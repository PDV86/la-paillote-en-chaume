"""Génère les notices de montage SEREPI (HTML A4 -> PDF) dans public/notices/.
Usage : python3 scripts/notices/build.py   (nécessite playwright + chromium)"""
import os, sys, asyncio, html
sys.path.insert(0, os.path.dirname(__file__))
from svg import *
import illus as I

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'notices')
FONTS = os.path.join(ROOT, 'node_modules', '@fontsource')
LOGO = open(os.path.join(ROOT, 'public', 'images', 'logo-serepi.svg')).read()
TEL = '06 37 10 94 63'; WEB = 'la-paillote-en-chaume.com'
TODO = lambda s: f'<mark>[{s}]</mark>'

CSS = f"""
@font-face{{font-family:'DM Sans';font-weight:400;src:url('file://{FONTS}/dm-sans/files/dm-sans-latin-400-normal.woff2')}}
@font-face{{font-family:'DM Sans';font-weight:500;src:url('file://{FONTS}/dm-sans/files/dm-sans-latin-500-normal.woff2')}}
@font-face{{font-family:'DM Sans';font-weight:600;src:url('file://{FONTS}/dm-sans/files/dm-sans-latin-600-normal.woff2')}}
@font-face{{font-family:'DM Serif Display';src:url('file://{FONTS}/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2')}}
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}}
body{{margin:0;font:10.5pt/1.5 'DM Sans',sans-serif;color:#2C2C2A;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.page{{width:210mm;height:297mm;padding:15mm 16mm 22mm;position:relative;page-break-after:always;overflow:hidden;background:#FAF7F2}}
.page:last-child{{page-break-after:auto}}
h1,h2,h3{{font-family:'DM Serif Display',serif;font-weight:400;margin:0;line-height:1.08}}
h1{{font-size:40pt}} h2{{font-size:21pt;margin-bottom:5mm}} h3{{font-size:13.5pt;margin-bottom:1.5mm}}
.kicker{{font-size:9pt;letter-spacing:.14em;text-transform:uppercase;color:#8B6914;font-weight:600}}
.foot{{position:absolute;left:16mm;right:16mm;bottom:9mm;display:flex;justify-content:space-between;font-size:8pt;color:#8A8378;border-top:1px solid #E3D5BC;padding-top:2.5mm}}
.cover{{background:#F5EDE0;display:flex;flex-direction:column}}
.cover .logo svg{{width:36mm;height:auto}}
.cover .hero{{flex:1;display:flex;align-items:center;justify-content:center;margin:4mm 0}}
.cover .hero svg{{width:auto;height:118mm}}
.facts{{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:2mm}}
.facts div{{background:#fff;border:1px solid #E3D5BC;border-radius:2mm;padding:3mm 3.5mm}}
.facts b{{display:block;font-size:8pt;color:#8A8378;font-weight:500;text-transform:uppercase;letter-spacing:.06em}}
.facts span{{font-weight:600;font-size:11pt}}
.lead{{font-size:12pt;max-width:150mm;margin:4mm 0 0;color:#4A4741}}
.grid{{display:grid;grid-template-columns:1fr 1fr;gap:5mm}}
.card{{background:#fff;border:1px solid #E3D5BC;border-radius:2.5mm;padding:4mm;break-inside:avoid}}
.part{{padding:2.5mm 3.5mm!important;display:grid;grid-template-columns:26mm 1fr;gap:3mm;align-items:center}}
.part svg{{width:26mm;height:auto;max-height:20mm}}
.part .l{{display:inline-flex;width:6.5mm;height:6.5mm;border-radius:50%;border:1.3px solid #B0851F;color:#B0851F;align-items:center;justify-content:center;font-weight:600;font-size:9.5pt;margin-right:2mm}}
.part .q{{font-family:'DM Serif Display';font-size:15pt;color:#8B6914;float:right}}
ul.tools{{columns:2;padding-left:4.5mm;margin:0;font-size:9.5pt}} ul.tools li{{margin-bottom:1mm}}
.warn{{background:#2C2C2A;color:#FAF7F2;border-radius:2.5mm;padding:4mm 5mm}}
.warn h3{{color:#E2C27E}}
.step{{display:grid;grid-template-rows:auto 1fr;gap:2mm}}
.step .n{{font-family:'DM Serif Display';font-size:26pt;color:#B0851F;line-height:1;float:left;margin:0 3mm 0 0}}
.step svg{{width:100%;height:46mm}} .sm .step svg{{height:30mm}} .sm .step p{{font-size:9.5pt}}
.step p{{margin:0;font-size:10pt}}
.tip{{font-size:9pt;color:#6E685F;margin-top:1.5mm}}
mark{{background:#FFF1B8;color:#6B5200;padding:0 1mm;border-radius:1mm;font-size:8.5pt}}
.contact{{background:#2C2C2A;color:#FAF7F2;border-radius:3mm;padding:7mm;display:grid;grid-template-columns:1fr auto;gap:6mm;align-items:center}}
.contact h2{{color:#FAF7F2;margin:0 0 2mm}}
.contact .big{{font-family:'DM Serif Display';font-size:20pt;color:#E2C27E}}
div.hs svg{{width:100%;height:58mm}} table.h{{width:100%;border-collapse:collapse;font-size:10pt}} table.h td{{border-bottom:1px solid #E3D5BC;padding:1.8mm 0}} table.h td:last-child{{text-align:right;font-weight:600}}
"""

def foot(title, n, total):
    return f'<div class="foot"><span>SEREPI · La paillote en chaume · {WEB} · {TEL}</span><span>{title} · {n}/{total}</span></div>'

def cover(model, diam, hero, facts, lead):
    f = ''.join(f'<div><b>{k}</b><span>{v}</span></div>' for k, v in facts)
    return f'''<section class="page cover"><div class="logo">{LOGO}</div>
<div style="margin-top:12mm"><p class="kicker">Notice de montage</p><h1>Paillote {model}</h1><p style="font-family:'DM Serif Display';font-size:20pt;color:#8B6914;margin:1mm 0 0">Ø {diam}</p><p class="lead">{lead}</p></div>
<div class="hero">{hero}</div><div class="facts">{f}</div>'''

def parts_page(parts, tools, before, height_svg, height_text):
    ps = ''.join(f'<div class="card part">{s}<div><span class="l">{l}</span><span class="q">× {q}</span><b>{name}</b><br><span style="font-size:9.5pt;color:#6E685F">{d}</span></div></div>' for l, name, q, d, s in parts)
    ts = ''.join(f'<li>{t}</li>' for t in tools)
    bs = ''.join(f'<li>{t}</li>' for t in before)
    return f'''<section class="page"><p class="kicker">Avant de commencer</p><h2>Contenu du colis</h2>
<div class="grid">{ps}</div>
<div class="grid" style="margin-top:5mm"><div class="card"><h3>Outils et matériel</h3><ul class="tools">{ts}</ul></div>
<div class="warn"><h3>À savoir</h3><ul style="margin:0;padding-left:4.5mm">{bs}</ul></div></div>
<div class="grid" style="margin-top:5mm;grid-template-columns:1fr 1.1fr;align-items:center"><div class="card hs" style="padding:2mm">{height_svg}</div><div><h3>Régler la hauteur</h3>{height_text}</div></div>'''

def steps_page(title, steps, kicker='Montage'):
    s = ''.join(f'<div class="card step">{svgx}<div><span class="n">{n}</span><h3>{t}</h3><p>{p}</p>{f"<p class=tip>{tip}</p>" if tip else ""}</div></div>' for n, t, p, tip, svgx in steps)
    return f'<section class="page"><p class="kicker">{kicker}</p><h2>{title}</h2><div class="grid" style="grid-auto-rows:1fr">{s}</div>'

def chaume_page(model_line):
    steps = [
        (1, 'Préparer les tuiles', 'Ouvrez les cartons et présentez chaque tuile crochets en nylon vers le haut.', '', I.chaume_unbox()),
        (2, 'Poser la première rangée', 'Accrochez les tuiles sur le cercle le plus bas de la structure, côte à côte, par leurs crochets.', '', I.chaume_row1()),
        (3, 'Finir la rangée', 'Pour la dernière tuile, recoupez l’excédent au couteau en gardant l’attache. Ne serrez pas deux tuiles l’une contre l’autre : cela forme des bosses.', '', I.chaume_cut()),
        (4, 'Monter rangée par rangée', 'Posez les rangées suivantes de la même façon, du bas vers le haut, chacune recouvrant la précédente.', TODO('À VALIDER : dernière rangée en tuiles plus denses à attaches blanches ?'), I.chaume_rows()),
        (5, 'Coiffer avec le cône', 'Posez le cône de faîtage au sommet, fixez son intérieur à la structure avec du fil, puis ajustez pour qu’aucun jour n’apparaisse.', '', I.chaume_cone()),
    ]
    s = ''.join(f'<div class="card step">{svgx}<div><span class="n">{n}</span><h3>{t}</h3><p>{p}</p>{f"<p class=tip>{tip}</p>" if tip else ""}</div></div>' for n, t, p, tip, svgx in steps)
    s += f'<div class="card" style="background:#F5EDE0"><h3>Pour {model_line}</h3><p style="margin:0">Commandez les pièces sur <b>{WEB}</b> : le calculateur donne les quantités et le kit s’ajoute au panier en un clic.</p><p class="tip">Le chaume dure en moyenne 8 à 12 ans selon le climat et l’exposition {TODO("À VALIDER : 6 à 8 ans ?")}. La structure reste : seules les tuiles se changent.</p></div>'
    return f'<section class="page sm"><p class="kicker">Couverture</p><h2>Poser le chaume</h2><div class="grid">{s}</div>'

def contact_page(extra=''):
    return f'''<section class="page"><p class="kicker">Entretien et service</p><h2>Faire durer votre paillote</h2>
<div class="grid"><div class="card"><h3>Chaque printemps</h3><ul style="margin:0;padding-left:4.5mm"><li>Retirez feuilles et débris accumulés sur le toit.</li><li>Vérifiez le serrage des boulons et des colliers.</li><li>Contrôlez le pied du mât ou des poteaux.</li></ul></div>
<div class="card"><h3>Quand changer le chaume ?</h3><p style="margin:0">Quand les tiges deviennent cassantes, se clairsèment ou laissent passer la lumière. Les tuiles se remplacent une à une : inutile de changer toute la couverture pour une tuile abîmée.</p></div>
<div class="card"><h3>Par vent fort</h3><p style="margin:0">Une paillote bien scellée résiste au vent. Ne montez pas sur la structure et évitez le montage par temps venteux.</p></div>
<div class="card"><h3>Démontage</h3><p style="margin:0">La paillote se démonte dans l’ordre inverse du montage : chaume, puis armature. Gardez la visserie dans un sac.</p></div></div>
{extra}
<div class="contact" style="margin-top:8mm"><div><h2>Une question sur le montage ?</h2><p style="margin:0">Envoyez-nous une photo de votre paillote : nous vous répondons avec les pièces et les quantités.</p></div><div style="text-align:right"><div class="big">{TEL}</div><div>{WEB}</div></div></div>'''

def doc(title, pages):
    total = len(pages)
    body = ''.join(p + foot(title, i + 1, total) + '</section>' for i, p in enumerate(pages))
    return f'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>{html.escape(title)} | SEREPI</title><style>{CSS}</style></head><body>{body}</body></html>'

HEIGHT_TXT = lambda roof, mast_len, note: f'''<p style="margin:0 0 2mm">Le {mast_len} est livré en 3,00 m. Plus la paillote est basse, plus l’ombre est large : nous conseillons un passage de <b>1,70 m</b> sous la dernière rangée de tuiles.</p>
<table class="h"><tr><td>Passage souhaité</td><td>1,70 m</td></tr><tr><td>+ hauteur du toit</td><td>{roof}</td></tr><tr><td>+ partie enterrée</td><td>≈ 0,35 m</td></tr><tr><td>= longueur du mât à garder</td><td>{note}</td></tr></table>
<p class="tip">Recoupez le mât avant de le sceller, côté pied.</p>'''

def bora():
    t = 'Notice de montage Bora'
    pages = [
        cover('Bora', '2,00 m', I.finished_bora(), [('Montage', 'Seul ou à deux'), ('Durée', f'≈ 2 h {TODO("À VALIDER")}'), ('Fondation', '1 trou 50 × 50 × 45 cm'), ('Chaume', '8 tuiles + 1 cône')],
              'Une armature acier d’un seul tenant qui s’emboîte sur un mât en pin : la paillote la plus simple à monter. Prévoyez une journée de séchage du béton entre la fondation et la pose du chaume.'),
        parts_page([
            ('a', 'Armature', 1, 'Acier, peinture polyzinc anticorrosion couleur chaume, d’un seul tenant', I.part_armature_bora()),
            ('b', 'Baleines', 4, 'Relient l’armature au collier du bas', I.part_rib()),
            ('c', 'Colliers', 2, 'S’emboîtent sur le mât', I.part_collar()),
            ('d', 'Mât', 1, 'Pin traité autoclave classe 4, Ø 10 cm, 3,00 m', I.part_mast()),
            ('e', 'Chaume', 9, '8 tuiles standard 80 × 42 cm + 1 cône de faîtage', svg(220, 90, tile(50, 25, 120, 55))),
            ('f', 'Visserie', '—', f'Boulons et vis fournis {TODO("À COMPLÉTER : nombre et dimensions")}', I.part_bolts()),
        ], ['Pelle et bêche', 'Niveau à bulle', 'Clé plate ou visseuse', 'Scie (pour recouper le mât)', 'Mètre', 'Béton prêt à l’emploi : ≈ 0,11 m³, soit une dizaine de sacs de 25 kg', '2 ronds d’acier Ø 10 mm, 30 cm', '2 étais ou chevrons', 'Couteau et fil (pose du chaume)', 'Mastic silicone (facultatif)'],
           ['Montez la paillote à deux si possible, gants aux mains.', 'Évitez de travailler par vent fort.', 'Vérifiez l’absence de réseaux enterrés avant de creuser.', 'Choisissez un sol stable et plat, à au moins 1,50 m d’un mur.'],
           I.step_height('40', 'mât', '1,70 m'), HEIGHT_TXT('0,40 m', 'mât', '≈ 2,45 m')),
        steps_page('Fondation et mât', [
            (1, 'Creuser la fondation', 'Creusez un trou de 50 × 50 cm sur 45 cm de profondeur. Coulez au fond 10 à 15 cm de béton de réglage, bien de niveau.', '', I.step_hole(1)),
            (2, 'Armer le pied du mât', 'Percez le pied du mât et passez-y 2 ronds d’acier Ø 10 mm en croix, dépassant de 10 cm de chaque côté : ils ancrent le mât dans le béton.', 'Conseil : enduisez de silicone la partie du mât qui sera noyée dans le béton.', I.step_rebar()),
            (3, 'Sceller le mât', 'Placez le mât dans le trou, vérifiez l’aplomb au niveau sur deux faces, étayez-le, puis remplissez de béton. Laissez durcir au moins 24 h.', f'{TODO("À VALIDER : temps de séchage")}', I.step_concrete()),
            (4, 'Glisser le collier libre', 'Faites glisser le collier libre le long du mât, jusqu’à mi-hauteur environ.', '', I.step_slide_collar()),
        ]),
        steps_page('Armature', [
            (5, 'Emboîter l’armature', 'Posez l’armature sur le haut du mât : son collier soudé s’emboîte sur le mât. Une seule personne suffit.', '', I.step_fit_frame()),
            (6, 'Visser les baleines', 'Vissez les 4 baleines à l’armature, puis au collier du bas. Remontez ce collier jusqu’à ce que les baleines soient tendues, et serrez.', '', I.step_ribs_bora()),
            (7, 'Contrôler', 'Vérifiez que l’armature est horizontale et que tous les boulons sont serrés.', '', svg(320, 230, mast(150, 110, 230, 14) + cone_frame(150, 30, 120, 26, 100, 3, 8) + level(150, 120, 90))),
            (8, 'Poser le chaume', '3 rangées de tuiles, du bas vers le haut, puis le cône de faîtage : voir la page suivante.', '', svg(320, 230, '<g transform="translate(0,10)">' + mast(160, 120, 220, 12) + thatch(160, 30, 130, 28, 120, 3) + '</g>')),
        ]),
        chaume_page('une Bora : 8 tuiles standard et 1 cône de faîtage'),
        contact_page(),
    ]
    return t, pages

def moorea():
    t = 'Notice de montage Moorea'
    pages = [
        cover('Moorea', '2,80 m', I.finished_moorea(), [('Montage', 'À deux'), ('Durée', f'≈ 3 h {TODO("À VALIDER")}'), ('Fondation', '1 trou 50 × 50 × 45 cm'), ('Chaume', f'5 rangées {TODO("À COMPLÉTER : tuiles")}')],
              'Une armature en aluminium en trois éléments, conçue par un bureau d’études, qui s’assemble au sol comme un jeu de construction avant d’être dressée sur son mât.'),
        parts_page([
            ('a', 'Éléments d’armature', 3, 'Aluminium anodisé, chacun un tiers du toit', I.part_sector(3)),
            ('b', 'Baleines latérales', 6, 'Se vissent sur les arêtes latérales des éléments', I.part_rib()),
            ('c', 'Baleines centrales', 3, 'Se vissent au centre de l’arête centrale', I.part_rib()),
            ('d · e', 'Colliers', '2 + 2', 'Fixés au mât, reçoivent arêtes et baleines', I.part_collar()),
            ('f', 'Mât', 1, 'Pin traité autoclave classe 4, Ø 12 cm, 3,00 m', I.part_mast()),
            ('g', 'Visserie', 26, f'18 boulons inox Ø 8 L 80 · 8 tire-fonds Ø 8 L 50 {TODO("À VALIDER : Ø 8 ou Ø 18")}', I.part_bolts()),
        ], ['Pelle et bêche', 'Niveau à bulle', 'Clé plate de 13 et visseuse', 'Scie (pour recouper le mât)', 'Mètre', 'Béton prêt à l’emploi : ≈ 0,11 m³, soit une dizaine de sacs de 25 kg', '2 ronds d’acier Ø 10 mm, 30 cm', '2 ou 3 étais', 'Couteau et fil (pose du chaume)', 'Mastic silicone (facultatif)'],
           ['Montage à deux personnes.', 'Évitez de travailler par vent fort.', 'Vérifiez l’absence de réseaux enterrés avant de creuser.', 'Prévoyez la place d’assembler l’armature au sol, à côté du trou.'],
           I.step_height('71', 'mât', '1,70 m'), HEIGHT_TXT('0,71 m', 'mât', '≈ 2,76 m')),
        steps_page('Assembler au sol', [
            (1, 'Visser les baleines', 'Sur chacun des 3 éléments, vissez les 2 baleines latérales (b) et la baleine centrale (c).', '', I.part_sector(3).replace('viewBox="0 0 220 150"', 'viewBox="0 -10 240 170"')),
            (2, 'Relier les éléments', 'Reliez les 3 éléments entre eux par les 2 colliers (d et e) : arêtes et baleines se boulonnent sur les oreilles des colliers. L’armature est assemblée.', '', I.step_assemble_ground(3)),
            (3, 'Fixer le mât', 'Armature posée sur le côté, emboîtez le mât dans les 2 colliers, puis fixez-le avec les tire-fonds.', '', svg(320, 230, line(40, 200, 220, 110, INK, 9) + line(40, 200, 220, 110, '#EDE3D3', 6) + cone_frame(240, 50, 70, 18, 120, 2, 6, INK, 1.4) + collar(195, 122, 0.7))),
            (4, 'Creuser la fondation', 'Creusez un trou de 50 × 50 cm sur 45 cm. Coulez 10 à 15 cm de béton de réglage, bien de niveau.', '', I.step_hole(1)),
        ]),
        steps_page('Dresser et sceller', [
            (5, 'Armer le pied du mât', 'Passez 2 ronds d’acier Ø 10 mm en croix dans le pied du mât, dépassant de 10 cm de chaque côté.', 'Conseil : enduisez de silicone la partie noyée dans le béton.', I.step_rebar()),
            (6, 'Dresser la paillote', 'À deux, faites pivoter l’ensemble pour amener le pied du mât dans le trou.', '', I.step_pivot()),
            (7, 'Sceller', 'Remplissez de béton en vérifiant la hauteur et l’horizontalité de l’armature. Étayez pendant la prise, au moins 24 h.', '', I.step_concrete()),
            (8, 'Poser le chaume', '5 rangées de tuiles, du bas vers le haut, puis le cône : voir la page suivante.', '', svg(320, 230, '<g transform="translate(0,10)">' + mast(160, 120, 220, 12) + thatch(160, 20, 140, 30, 120, 5) + '</g>')),
        ]),
        chaume_page('une Moorea : tuiles standard et 1 cône de faîtage ' + TODO('À COMPLÉTER : nombre de tuiles')),
        contact_page(),
    ]
    return t, pages

def acapulco():
    t = 'Notice de montage Acapulco'
    pages = [
        cover('Acapulco', '3,80 m', I.finished_acapulco(), [('Montage', 'À deux ou trois'), ('Durée', f'≈ ½ journée {TODO("À VALIDER")}'), ('Fondation', '4 trous 50 × 50 × 45 cm'), ('Chaume', f'6 rangées {TODO("À COMPLÉTER : tuiles")}')],
              'La grande paillote sur quatre poteaux : une armature en aluminium en quatre éléments, réunis par un axe central, qui couvre une table de 8 à 10 personnes.'),
        parts_page([
            ('a', 'Éléments d’armature', 4, 'Aluminium anodisé, chacun un quart du toit', I.part_sector(4)),
            ('b', 'Baleines centrales', 4, 'Au centre de l’arête centrale de chaque élément', I.part_rib()),
            ('c', 'Baleines latérales', 8, 'Sur les arêtes latérales des éléments', I.part_rib()),
            ('e', 'Axe central', 1, 'Reçoit les arêtes et les baleines des 4 éléments', I.part_axis()),
            ('f', 'Poteaux', 4, 'Pin traité autoclave classe 4, Ø 12 cm, 2,30 m', I.part_mast()),
            ('d', 'Visserie', 56, '40 boulons inox Ø 8 L 80 · 16 tire-fonds Ø 8 L 50', I.part_bolts()),
        ], ['Pelle et bêche', 'Niveau à bulle', 'Clé plate de 13 et visseuse', '4 piquets pour repérer les trous', 'Mètre', 'Béton prêt à l’emploi : ≈ 0,45 m³, soit une quarantaine de sacs de 25 kg', '8 ronds d’acier Ø 12 mm, 30 cm', 'Étais', 'Couteau et fil (pose du chaume)', 'Mastic silicone (facultatif)'],
           ['Montage à deux ou trois personnes.', 'Évitez de travailler par vent fort.', 'Vérifiez l’absence de réseaux enterrés avant de creuser.', 'Les poteaux livrés en 2,30 m et enterrés de 35 cm laissent 1,80 m de passage.'],
           I.step_height('—', 'poteau', '1,70 m'),
           '<p style="margin:0 0 2mm">Les poteaux livrés mesurent 2,30 m. Enterrés de 35 cm, ils laissent un passage de 1,80 m sous le toit. Pour une paillote plus basse et une ombre plus large, nous conseillons <b>1,70 m</b> : recoupez les 4 poteaux de 10 cm, côté pied.</p><p class="tip">Avant de couler le béton, accrochez une tuile sur la dernière rangée pour vérifier la hauteur réelle.</p>'),
        steps_page('Assembler et implanter', [
            (1, 'Visser les baleines', 'Sur chacun des 4 éléments, vissez la baleine centrale (b) et les 2 baleines latérales (c) : 12 baleines en tout.', '', I.part_sector(4).replace('viewBox="0 0 220 150"', 'viewBox="0 -10 240 170"')),
            (2, 'Relier à l’axe central', 'Boulonnez les 4 éléments sur l’axe central (e). Posez l’armature à plat à son emplacement définitif.', '', I.step_assemble_ground(4)),
            (3, 'Repérer et creuser', 'Sous chaque sabot, plantez un piquet. Retirez l’armature, puis creusez 4 trous de 50 × 50 × 45 cm, avec 10 cm de béton de réglage.', '', I.step_hole(4)),
            (4, 'Armer les poteaux', 'Passez 2 ronds d’acier Ø 12 mm en croix dans le pied de chaque poteau, dépassant de 10 cm de chaque côté.', '', I.step_rebar('Ø 12 mm')),
        ]),
        steps_page('Dresser et sceller', [
            (5, 'Fixer deux poteaux', 'Basculez l’armature à la verticale et fixez 2 poteaux dans leurs sabots avec les tire-fonds.', '', svg(320, 230, ground(10, 310, 210) + cone_frame(170, 40, 70, 90, 120, 2, 6, INK, 1.4) + mast(120, 120, 205, 10) + mast(220, 120, 205, 10))),
            (6, 'Dresser la paillote', 'En appui sur ces 2 poteaux, faites pivoter l’ensemble pour les amener dans leurs trous. Maintenez pendant qu’une autre personne fixe le 3e puis le 4e poteau.', '', I.step_tilt_acapulco()),
            (7, 'Régler et sceller', 'Vérifiez l’horizontalité de l’armature, les écarts et l’aplomb des poteaux, puis coulez le béton. Laissez durcir au moins 24 h.', '', I.step_level_posts()),
            (8, 'Poser le chaume', '6 rangées de tuiles, du bas vers le haut, tuiles d’angle sur les arêtes, puis le cône : voir la page suivante.', '', svg(320, 230, '<g transform="translate(0,10)">' + thatch(160, 20, 145, 32, 130, 6) + '</g>')),
        ]),
        chaume_page('une Acapulco : tuiles standard, tuiles d’angle et 1 cône ' + TODO('À COMPLÉTER : quantités')),
        contact_page(),
    ]
    return t, pages

def chaume():
    t = 'Notice de pose du chaume'
    p1 = cover('', '', I.finished_bora(), [('Pose', 'Seul ou à deux'), ('Outils', 'Couteau, fil'), ('Sens', 'Du bas vers le haut'), ('Pente', '30° à 40°')],
               'Couvrir une paillote neuve ou renouveler un chaume usé : les tuiles de roseau s’accrochent rangée par rangée, puis un cône de faîtage coiffe le sommet. Tous modèles.')
    p1 = p1.replace('<h1>Paillote </h1>', '<h1>Pose du chaume</h1>').replace('<p class="kicker">Notice de montage</p>', '<p class="kicker">Notice de pose</p>').replace("<p style=\"font-family:'DM Serif Display';font-size:20pt;color:#8B6914;margin:1mm 0 0\">Ø </p>", "<p style=\"font-family:'DM Serif Display';font-size:20pt;color:#8B6914;margin:1mm 0 0\">Tuiles et cône de faîtage</p>")
    qty = '''<div class="card" style="margin-top:6mm"><h3>Quantités par modèle</h3><table class="h"><tr><td>Bora Ø 2,00 m · 3 rangées</td><td>8 tuiles + 1 cône</td></tr><tr><td>Moorea Ø 2,80 m · 5 rangées</td><td>''' + TODO('À COMPLÉTER') + '''</td></tr><tr><td>Acapulco Ø 3,80 m · 6 rangées</td><td>''' + TODO('À COMPLÉTER') + '''</td></tr><tr><td>Autre toit rond</td><td>≈ 4 tuiles / m² + 1 cône</td></tr></table><p class="tip">Toit à pans : ajoutez une tuile d’angle par arête. Toit à deux pans : des faîtières en V sur le faîtage.</p></div>'''
    renew = '''<div class="card" style="margin-top:5mm"><h3>Renouveler un chaume usé</h3><p style="margin:0">Décrochez les anciennes tuiles et le cône : la structure reste en place. Vérifiez au passage le serrage de l’armature, puis posez les tuiles neuves comme ci-dessous.</p></div>'''
    pages = [p1, chaume_page('commander vos pièces').replace('<h2>Poser le chaume</h2>', '<h2>Les cinq étapes de la pose</h2>'), contact_page(qty + renew)]
    return t, pages

async def render(items):
    from playwright.async_api import async_playwright
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        for name, (title, pages) in items.items():
            h = os.path.join(OUT, name + '.html')
            open(h, 'w').write(doc(title, pages))
            await pg.goto('file://' + h); await pg.wait_for_timeout(300)
            await pg.pdf(path=os.path.join(OUT, name + '.pdf'), format='A4', print_background=True, prefer_css_page_size=True)
            os.remove(h)
            print('ok', name)
        await b.close()

if __name__ == '__main__':
    asyncio.run(render({'notice-montage-bora': bora(), 'notice-montage-moorea': moorea(), 'notice-montage-acapulco': acapulco(), 'notice-pose-chaume': chaume()}))
