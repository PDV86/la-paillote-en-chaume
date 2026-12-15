"""Illustrations vectorielles des notices SEREPI (trait anthracite, accents or)."""
import math
INK = '#2C2C2A'; GOLD = '#B0851F'; STRAW = '#D4A84B'; SAND = '#F5EDE0'; LIN = '#E7DCC9'; MUTED = '#8A8378'

def svg(w, h, body):
    return f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">{body}</svg>'

def ell(cx, cy, rx, ry, c=INK, sw=1.6, dash=None, fill='none'):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" stroke="{c}" stroke-width="{sw}" fill="{fill}"{d}/>'

def line(x1, y1, x2, y2, c=INK, sw=1.6, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{sw}"{d}/>'

def rect(x, y, w, h, c=INK, sw=1.6, fill='none', rx=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" stroke="{c}" stroke-width="{sw}" fill="{fill}"/>'

def path(d, c=INK, sw=1.6, fill='none', dash=None):
    ds = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<path d="{d}" stroke="{c}" stroke-width="{sw}" fill="{fill}"{ds}/>'

def text(x, y, s, size=13, c=INK, anchor='middle', weight=600):
    return f'<text x="{x}" y="{y}" font-family="DM Sans" font-size="{size}" font-weight="{weight}" fill="{c}" stroke="none" text-anchor="{anchor}">{s}</text>'

def tag(x, y, s, c=GOLD):
    return f'<circle cx="{x}" cy="{y}" r="11" fill="#fff" stroke="{c}" stroke-width="1.5"/>' + text(x, y + 4.5, s, 13, c)

def dim_v(x, y1, y2, label, c=GOLD, side=1):
    a = 5
    out = line(x, y1, x, y2, c, 1.2)
    out += line(x - a, y1, x + a, y1, c, 1.2) + line(x - a, y2, x + a, y2, c, 1.2)
    out += f'<text x="{x + side * 8}" y="{(y1 + y2) / 2 + 4}" font-family="DM Sans" font-size="12" font-weight="600" fill="{c}" text-anchor="{"start" if side > 0 else "end"}">{label}</text>'
    return out

def dim_h(x1, x2, y, label, c=GOLD):
    a = 5
    return line(x1, y, x2, y, c, 1.2) + line(x1, y - a, x1, y + a, c, 1.2) + line(x2, y - a, x2, y + a, c, 1.2) + text((x1 + x2) / 2, y - 7, label, 12, c)

def cone_frame(cx, top, rx, ry, base_y, rings=3, ribs=8, c=INK, sw=1.6, sector=None, hide_back=True):
    """Armature conique vue en perspective : anneaux + baleines."""
    out = ''
    for i in range(1, rings + 1):
        f = i / rings
        y = top + (base_y - top) * f
        out += ell(cx, y, rx * f, ry * f, c, sw)
    for k in range(ribs):
        t = 2 * math.pi * k / ribs + 0.2
        x = cx + rx * math.cos(t); y = base_y + ry * math.sin(t)
        back = math.sin(t) < -0.2
        out += line(cx, top, x, y, c, sw * (0.7 if back else 1), '3 4' if (back and hide_back) else None)
    return out

def thatch(cx, top, rx, ry, base_y, rows=3, eave=14):
    """Toit en chaume : bandes de roseau dorées, rangée par rangée, + cône."""
    out = ''
    for r in range(rows, 0, -1):
        f = r / rows; f0 = (r - 1) / rows
        y = top + (base_y - top) * f; y0 = top + (base_y - top) * f0
        rxx = rx * f + (eave if r == rows else 4); ryy = ry * f + (eave / 3 if r == rows else 1)
        rx0 = rx * f0; ry0 = ry * f0
        d = f'M{cx - rx0:.1f},{y0:.1f} L{cx - rxx:.1f},{y + 6:.1f} A{rxx:.1f},{ryy:.1f} 0 0 0 {cx + rxx:.1f},{y + 6:.1f} L{cx + rx0:.1f},{y0:.1f} Z'
        out += path(d, GOLD, 1.2, STRAW if r % 2 else '#C99A3C')
        n = int(10 + 18 * f)
        for i in range(n + 1):
            t = math.pi * i / n
            xa = cx - rxx * math.cos(t); ya = y + 6 + ryy * math.sin(t)
            xb = cx - rx0 * math.cos(t); yb = y0 + ry0 * math.sin(t)
            xm = xa + (xb - xa) * 0.55; ym = ya + (yb - ya) * 0.55
            out += line(xa, ya, xm, ym, '#9C7424', 0.8)
    out += path(f'M{cx - 22},{top + 16} L{cx},{top - 10} L{cx + 22},{top + 16} Q{cx},{top + 24} {cx - 22},{top + 16} Z', GOLD, 1.2, '#C99A3C')
    out += path(f'M{cx - 4},{top - 4} L{cx},{top - 16} L{cx + 4},{top - 4} Z', INK, 1, INK)
    return out

def mast(cx, y1, y2, w=12, c=INK, fill='#EDE3D3'):
    return rect(cx - w / 2, y1, w, y2 - y1, c, 1.6, fill, 2) + line(cx - w / 2 + 3, y1 + 10, cx - w / 2 + 3, y2 - 10, '#C9B99C', 1)

def ground(x1, x2, y):
    out = line(x1, y, x2, y, MUTED, 1.4)
    for x in range(int(x1) + 6, int(x2), 14):
        out += line(x, y + 2, x - 7, y + 9, '#C9BFAF', 1)
    return out

def person(x, y, h=150, c=MUTED):
    """Silhouette schématique debout (repère d'échelle)."""
    s = h / 150
    hd = f'<circle cx="{x}" cy="{y - 138 * s}" r="{10 * s}" stroke="{c}" stroke-width="1.5" fill="none"/>'
    body = path(f'M{x},{y - 127 * s} L{x},{y - 62 * s} M{x},{y - 112 * s} L{x - 20 * s},{y - 80 * s} M{x},{y - 112 * s} L{x + 20 * s},{y - 80 * s} M{x},{y - 62 * s} L{x - 14 * s},{y} M{x},{y - 62 * s} L{x + 14 * s},{y}', c, 1.5)
    return hd + body

def hole(cx, y, w=90, d=40, depth=50, label=True):
    """Trou de fondation en perspective."""
    out = path(f'M{cx - w / 2 - 30},{y + 8} L{cx - w / 2 + d / 2 - 10},{y - d / 2 - 12} L{cx + w / 2 + d / 2 + 30},{y - d / 2 - 12} L{cx + w / 2 + 14},{y + 8} Z', '#C9BFAF', 1, '#EFE6D8')
    out += path(f'M{cx - w / 2},{y} L{cx - w / 2 + d / 2},{y - d / 2} L{cx + w / 2 + d / 2},{y - d / 2} L{cx + w / 2},{y} Z', INK, 1.5, '#8C7F6B')
    out += path(f'M{cx - w / 2},{y} L{cx - w / 2},{y + depth} L{cx + w / 2},{y + depth} L{cx + w / 2},{y} M{cx + w / 2},{y + depth} L{cx + w / 2 + d / 2},{y + depth - d / 2} L{cx + w / 2 + d / 2},{y - d / 2}', INK, 1.5, '#EFE6D8')
    out += rect(cx - w / 2, y + depth - 12, w, 12, 'none', 0, '#CFC6B8')
    return out

def collar(cx, cy, s=1.0, c=INK):
    return (path(f'M{cx - 18 * s},{cy} A{18 * s},{9 * s} 0 0 0 {cx + 18 * s},{cy}', c, 2)
            + path(f'M{cx - 18 * s},{cy} L{cx - 30 * s},{cy - 2 * s} M{cx + 18 * s},{cy} L{cx + 30 * s},{cy - 2 * s}', c, 2)
            + f'<circle cx="{cx - 26 * s}" cy="{cy - 2 * s}" r="{2.2 * s}" stroke="{c}" stroke-width="1.2"/><circle cx="{cx + 26 * s}" cy="{cy - 2 * s}" r="{2.2 * s}" stroke="{c}" stroke-width="1.2"/>'
            + path(f'M{cx - 18 * s},{cy} L{cx - 18 * s},{cy + 10 * s} A{18 * s},{9 * s} 0 0 0 {cx + 18 * s},{cy + 10 * s} L{cx + 18 * s},{cy}', c, 2))

def rib(x1, y1, x2, y2, c=INK):
    return line(x1, y1, x2, y2, c, 4) + line(x1, y1, x2, y2, '#fff', 1.6) + f'<circle cx="{x1 + 6}" cy="{y1}" r="2" stroke="{c}"/><circle cx="{x2 - 6}" cy="{y2}" r="2" stroke="{c}"/>'

def bolt(x, y, L=36, c=INK):
    return rect(x, y - 5, 8, 10, c, 1.4, '#fff', 1) + line(x + 8, y, x + 8 + L, y, c, 2.4) + ''.join(line(x + 14 + i * 4, y - 3, x + 12 + i * 4, y + 3, c, 0.8) for i in range(int(L / 5)))

def level(cx, cy, w=70):
    return rect(cx - w / 2, cy - 7, w, 14, GOLD, 1.5, '#FFF8E6', 3) + rect(cx - 9, cy - 4, 18, 8, GOLD, 1, '#E8F1D9', 4) + f'<circle cx="{cx}" cy="{cy}" r="2.5" fill="{GOLD}" stroke="none"/>'

def arrow(x1, y1, x2, y2, c=GOLD, sw=2):
    ang = math.atan2(y2 - y1, x2 - x1); a = 9
    p1 = (x2 - a * math.cos(ang - 0.45), y2 - a * math.sin(ang - 0.45)); p2 = (x2 - a * math.cos(ang + 0.45), y2 - a * math.sin(ang + 0.45))
    return line(x1, y1, x2, y2, c, sw) + path(f'M{p1[0]:.1f},{p1[1]:.1f} L{x2},{y2} L{p2[0]:.1f},{p2[1]:.1f}', c, sw)

def curved_arrow(x1, y1, x2, y2, bend=-40, c=GOLD):
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2 + bend
    ang = math.atan2(y2 - my, x2 - mx); a = 9
    p1 = (x2 - a * math.cos(ang - 0.45), y2 - a * math.sin(ang - 0.45)); p2 = (x2 - a * math.cos(ang + 0.45), y2 - a * math.sin(ang + 0.45))
    return path(f'M{x1},{y1} Q{mx},{my} {x2},{y2}', c, 2) + path(f'M{p1[0]:.1f},{p1[1]:.1f} L{x2},{y2} L{p2[0]:.1f},{p2[1]:.1f}', c, 2)

def tile(x, y, w=120, h=60, hooks=True):
    """Tuile de chaume vue de face : capsule en haut, tiges vers le bas."""
    out = rect(x, y, w, 10, INK, 1.2, '#7A6A55', 2)
    out += path(f'M{x},{y + 10} L{x - 4},{y + h} L{x + w + 4},{y + h} L{x + w},{y + 10} Z', GOLD, 1.2, STRAW)
    for i in range(0, w + 8, 4):
        out += line(x + i - 2, y + 12, x + i * 1.03 - 4, y + h - 2, '#9C7424', 0.7)
    if hooks:
        for k in range(3):
            hx = x + 20 + k * (w - 40) / 2
            out += path(f'M{hx},{y} L{hx},{y - 10} Q{hx},{y - 16} {hx + 6},{y - 14}', INK, 1.8)
    return out
