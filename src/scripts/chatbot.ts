// Assistant du site, sans IA : le visiteur choisit un sujet ou écrit sa question ; la réponse vient de /chatbot.json
// (src/data/chatbot.ts). Une surface (« 10 m2 ») ou un nom de modèle déclenche le calcul des tuiles et du prix.
// La conversation est gardée le temps de la visite (sessionStorage), pour survivre au passage d'une page à l'autre.

type Link = { label: string; href: string };
type Intent = { id: string; chip: string; keys: string[]; html: string; links: Link[]; next: string[] };
type Model = { id: string; name: string; diam: string; tiles: number | null; cones: number };
type Data = {
  hello: string; start: string[]; fallback: string; fallbackLinks: Link[]; fallbackNext: string[];
  shop: boolean; tva: number; perM2: number; tile: { unitHT: number; tierMin: number; tierHT: number }; coneHT: number;
  models: Model[]; links: { calc: string; devis: string }; intents: Intent[];
};
type Msg = { who: 'bot' | 'me'; html: string };

const root = document.querySelector<HTMLElement>('[data-bot]');
if (root) {
  const fab = root.querySelector<HTMLButtonElement>('[data-bot-open]')!;
  const panel = root.querySelector<HTMLElement>('.bot-panel')!;
  const log = root.querySelector<HTMLElement>('[data-bot-log]')!;
  const form = root.querySelector<HTMLFormElement>('[data-bot-form]')!;
  const input = form.querySelector<HTMLInputElement>('input')!;
  const KEY = 'serepi-bot';
  let data: Data | null = null;
  let msgs: Msg[] = [];
  try { msgs = JSON.parse(sessionStorage.getItem(KEY) || '[]') as Msg[]; } catch { msgs = []; }

  const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
  const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  const norm = (s: string) => fold(s).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const fmt = (n: number) => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const both = (ht: number) => `${fmt(Math.round(ht * (1 + data!.tva) * 100) / 100)} TTC (${fmt(ht)} HT)`;
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch { /* navigation privée */ } };
  const byId = (id: string) => data!.intents.find((i) => i.id === id);

  const extras = (links: Link[], next: string[]) =>
    (links.length ? `<p class="bot-links">${links.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join('')}</p>` : '') +
    (next.length ? `<div class="bot-chips">${next.map((id) => byId(id)).filter(Boolean).map((i) => `<button type="button" data-bot-chip="${i!.id}">${esc(i!.chip)}</button>`).join('')}</div>` : '');

  function draw() {
    log.innerHTML = msgs.map((m) => `<div class="bot-msg from-${m.who}">${m.html}</div>`).join('');
    // Seules les suggestions du dernier message restent actives.
    log.querySelectorAll('.bot-msg:not(:last-child) .bot-chips').forEach((el) => el.remove());
    // On cale la vue sur la question posée, pour lire la réponse depuis son début.
    const k = log.children; const el = (k[k.length - 2] || k[k.length - 1]) as HTMLElement | undefined;
    log.scrollTop = el ? el.offsetTop - log.offsetTop - 8 : 0;
  }
  function say(who: Msg['who'], html: string) { msgs.push({ who, html }); save(); draw(); }

  /** Calcul des tuiles : quantité, palier de prix, cône, bouton d'ajout au panier (le panier du site écoute data-kit). */
  function quote(tiles: number, cones: number, intro: string): string {
    const d = data!; const unit = tiles >= d.tile.tierMin ? d.tile.tierHT : d.tile.unitHT;
    const ht = Math.round((tiles * unit + cones * d.coneHT) * 100) / 100;
    const detail = `${tiles} tuiles standard à ${fmt(unit)} HT${cones ? ` et ${cones} cône de faîtage à ${fmt(d.coneHT)} HT` : ''}`;
    const kit: [string, number][] = [['tuile', tiles]]; if (cones) kit.push(['cone', cones]);
    const hint = tiles < d.tile.tierMin ? `<p>À partir de ${d.tile.tierMin} tuiles, la tuile passe à ${fmt(d.tile.tierHT)} HT.</p>` : '';
    return `<p>${intro}</p><p>${detail}, soit <b>${both(ht)}</b>, hors frais de port.</p>${hint}` +
      (d.shop ? `<p><button type="button" class="btn gold sm" data-kit="${esc(JSON.stringify(kit))}">Ajouter au panier</button></p>` : `<p>Le prix du transport vous est confirmé sur devis.</p>`);
  }

  function answer(text: string): string {
    const d = data!; const q = norm(text); const words = q.split(' ');
    if (/^(bonjour|bonsoir|salut|hello|coucou)( |$)/.test(q) && words.length <= 3) return d.hello + extras([], d.start);
    if (/^(merci|super|parfait|ok)( |$)/.test(q) && words.length <= 4) return '<p>Avec plaisir. Une autre question ?</p>' + extras([], d.start);
    // 1. Une surface : « 10 m2 », « 12,5 m² », « 8 mètres carrés ».
    const m2 = fold(text).match(/(\d+(?:[.,]\d+)?)\s*(?:m2|m 2|metres? carres?|m carres?)(?![a-z0-9])/);
    if (m2) {
      const s = parseFloat(m2[1].replace(',', '.'));
      if (s > 0 && s <= 240) {
        const n = Math.ceil(s * d.perM2);
        return quote(n, 0, `Pour ${s.toLocaleString('fr-FR')} m² de toiture mesurée dans la pente, comptez environ ${n} tuiles (${d.perM2} par m²).`) +
          `<p>Sur un toit rond, ajoutez un cône de faîtage : ${both(d.coneHT)}. Toit à pans ou à deux versants : <a href="${d.links.devis}">envoyez une photo</a>, nous vérifions le compte.</p>` + extras([], ['fixation', 'livraison']);
      }
    }
    // 2. Score par mots-clés.
    let best: Intent | null = null; let score = 0;
    for (const it of d.intents) {
      let s = 0;
      for (const raw of it.keys) {
        const strong = raw.endsWith('!'); const k = strong ? raw.slice(0, -1) : raw;
        const hit = k.includes(' ') ? (' ' + q + ' ').includes(' ' + k) : words.some((w) => (k.length < 4 ? w === k : w.startsWith(k)));
        if (hit) s += k.includes(' ') ? 3 : strong ? 2 : 1;
      }
      if (s > score) { score = s; best = it; }
    }
    // 3. Un modèle cité avec une question de quantité, de prix ou de renouvellement : le compte exact.
    const mod = d.models.find((m) => words.includes(m.id));
    const roof = /tuile|chaume|renouvel|chang|remplac|refaire|toit|recouvr|couvert/.test(q);
    if (mod && !roof && best && best.id === 'prix') best = byId('paillote') || best;
    if (mod && mod.tiles && (!best || ['quantite', 'prix', 'renouveler', 'paillote', 'modeles'].includes(best.id)) && roof) {
      return quote(mod.tiles, mod.cones, `Le chaume d’une ${mod.name} (Ø ${mod.diam}) : ${mod.tiles} tuiles standard et ${mod.cones} cône de faîtage.`) + extras([], ['fixation', 'livraison']);
    }
    if (best && score > 0) return best.html + extras(best.links, best.next);
    return d.fallback + extras(d.fallbackLinks, d.fallbackNext);
  }

  async function load(): Promise<boolean> {
    if (data) return true;
    try { const r = await fetch(root!.dataset.src!); if (!r.ok) throw new Error(String(r.status)); data = (await r.json()) as Data; return true; } catch { return false; }
  }
  async function open() {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); root!.classList.add('open');
    try { sessionStorage.setItem(KEY + '-open', '1'); } catch { /* rien */ }
    if (!(await load())) { log.innerHTML = '<div class="bot-msg from-bot"><p>L’assistant est indisponible pour le moment. Vous pouvez nous appeler ou passer par la page Contact.</p></div>'; return; }
    if (!msgs.length) say('bot', data!.hello + extras([], data!.start)); else draw();
    if (matchMedia('(min-width:700px)').matches) input.focus();
  }
  function close() {
    panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); root!.classList.remove('open');
    try { sessionStorage.removeItem(KEY + '-open'); } catch { /* rien */ }
    fab.focus();
  }

  fab.addEventListener('click', () => (panel.hidden ? open() : close()));
  root.querySelector('[data-bot-close]')!.addEventListener('click', close);
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim(); if (!text || !data) return;
    input.value = '';
    say('me', `<p>${esc(text)}</p>`); say('bot', answer(text));
  });
  log.addEventListener('click', (e) => {
    const chip = (e.target as HTMLElement).closest<HTMLElement>('[data-bot-chip]'); if (!chip || !data) return;
    const it = byId(chip.dataset.botChip!); if (!it) return;
    say('me', `<p>${esc(it.chip)}</p>`); say('bot', it.html + extras(it.links, it.next));
  });
  let wasOpen = false; try { wasOpen = sessionStorage.getItem(KEY + '-open') === '1'; } catch { /* rien */ }
  if (wasOpen && msgs.length) open();
}

export {};
