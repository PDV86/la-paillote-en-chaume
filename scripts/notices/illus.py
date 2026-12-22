"""Schémas des étapes, par modèle."""
from svg import *

def finished_bora(rows=3):
    b = ground(20, 380, 330)
    b += mast(200, 150, 330, 12)
    b += thatch(200, 60, 150, 34, 150, rows)
    b += person(320, 330, 120)
    return svg(400, 345, b)

def finished_moorea():
    b = ground(10, 410, 330) + mast(210, 150, 330, 14) + thatch(210, 40, 185, 40, 150, 5) + person(345, 330, 110)
    return svg(420, 345, b)

def finished_acapulco():
    b = ground(10, 430, 330)
    for x in (80, 175, 265, 360):
        b += mast(x, 165 if x in (80, 360) else 158, 330 if x in (80, 360) else 318, 12)
    b += thatch(220, 30, 200, 44, 150, 6) + person(220, 330, 105)
    return svg(440, 345, b)

# ---------- Contenu du colis ----------
def part_armature_bora():
    return svg(220, 120, cone_frame(110, 18, 95, 22, 92, 3, 8))
def part_rib():
    return svg(220, 60, rib(30, 34, 190, 26))
def part_collar():
    return svg(120, 70, collar(60, 32, 1.3))
def part_mast(label='Ø 10 cm · 3,00 m'):
    return svg(120, 150, mast(60, 10, 140, 16) + text(60, 148, '', 10))
def part_sector(n=3):
    """Élément d'armature (secteur de cône)."""
    import math
    span = 2 * math.pi / n
    cx, top, rx, ry, by = 40, 20, 160, 40, 100
    b = ''
    for f in (0.34, 0.67, 1):
        a0, a1 = -0.15, -0.15 + span * 0.9
        x0 = cx + rx * f * math.cos(a0); y0 = top + (by - top) * f + ry * f * math.sin(a0)
        x1 = cx + rx * f * math.cos(a1); y1 = top + (by - top) * f + ry * f * math.sin(a1)
        b += path(f'M{x0:.1f},{y0:.1f} A{rx * f:.1f},{ry * f:.1f} 0 0 1 {x1:.1f},{y1:.1f}', INK, 1.6)
    for a in (-0.15, -0.15 + span * 0.45, -0.15 + span * 0.9):
        x = cx + rx * math.cos(a); y = by + ry * math.sin(a)
        b += line(cx, top, x, y, INK, 3 if a != -0.15 + span * 0.45 else 1.6)
    return svg(220, 150, b)
def part_axis():
    b = rect(52, 10, 16, 110, INK, 1.6, '#fff', 2)
    for y in (20, 100):
        b += path(f'M60,{y} L20,{y + 6} M60,{y} L100,{y + 6} M60,{y} L35,{y - 8} M60,{y} L85,{y - 8}', INK, 2)
    return svg(120, 130, b)
def part_bolts():
    return svg(160, 70, bolt(20, 22, 60) + bolt(20, 50, 34))

# ---------- Étapes communes ----------
def step_height(roof_cm, mast_m, rec='1,70 m'):
    b = ground(20, 380, 300) + rect(150, 300, 60, 30, 'none', 0, '#E3D9C9') + mast(180, 110, 330, 12)
    b += thatch(180, 30, 120, 26, 110, 3)
    b += dim_v(330, 110, 140, f'toit {roof_cm} cm')
    b += dim_v(330, 140, 300, f'passage {rec} conseillé')
    b += dim_v(60, 300, 330, 'enterré', GOLD, -1)
    b += person(270, 300, 155)
    return svg(400, 345, b)

def step_hole(n=1, spacing=None, side='50 cm', deep='45 cm', bed='10 à 15 cm'):
    if n == 1:
        b = hole(160, 90, 120, 50, 80) + dim_h(100, 220, 205, side) + dim_v(250, 90, 170, deep) + dim_h(222, 272, 58, '')
        b += text(160, 230, f'béton de réglage : {bed}', 12, MUTED, 'middle', 500)
        return svg(320, 245, b)
    b = ''
    pts = [(80, 70), (250, 50), (110, 170), (280, 150)]
    for x, y in pts:
        b += hole(x, y, 56, 26, 34)
    b += line(110, 200, 280, 180, GOLD, 1.2, '4 4') + text(195, 210, '≈ 2,00 m', 12, GOLD)
    return svg(360, 230, b)

def step_rebar(d='Ø 10 mm'):
    b = mast(120, 20, 200, 26)
    b += line(70, 178, 170, 186, INK, 3) + line(88, 192, 152, 168, INK, 3)
    b += dim_h(146, 170, 210, '+10 cm')
    b += text(210, 120, f'2 ronds d’acier', 12, INK, 'start') + text(210, 137, d, 12, GOLD, 'start')
    return svg(320, 225, b)

def step_concrete():
    b = ground(20, 300, 120) + path('M100,120 L100,200 L220,200 L220,120', INK, 1.5, '#D9D1C4')
    b += mast(160, 20, 190, 16) + level(160, 70, 18) + rect(168, 60, 0, 0)
    b += line(176, 40, 176, 112, GOLD, 1.2, '3 3') + text(240, 60, 'aplomb', 12, GOLD, 'start')
    b += line(152, 150, 80, 118, MUTED, 1.5) + line(168, 150, 245, 118, MUTED, 1.5) + text(250, 112, 'étais', 11, MUTED, 'start', 500)
    return svg(320, 215, b)

def step_slide_collar():
    b = mast(150, 30, 220, 16) + collar(150, 150, 1) + arrow(205, 90, 205, 140) + text(215, 118, 'collier libre', 12, INK, 'start')
    return svg(320, 230, b)

def step_fit_frame():
    b = mast(150, 110, 240, 14) + cone_frame(150, 30, 120, 26, 100, 3, 8) + arrow(290, 20, 290, 70) + collar(150, 172, 0.8)
    return svg(320, 250, b)

def step_ribs_bora():
    b = mast(150, 100, 240, 14) + cone_frame(150, 20, 120, 26, 90, 3, 8, MUTED, 1.2)
    b += collar(150, 168, 0.8)
    for x, y in ((80, 84), (220, 84), (110, 104), (190, 104)):
        b += line(x, y, 150 + (x - 150) * 0.13, 166, GOLD, 3)
    b += tag(270, 150, 'b')
    return svg(320, 250, b)

def step_assemble_ground(n=3):
    import math
    b = ''
    cx, cy = 160, 110
    for k in range(n):
        a = 2 * math.pi * k / n - 1.6
        dx, dy = 22 * math.cos(a + math.pi / n), 10 * math.sin(a + math.pi / n)
        for f in (0.4, 0.7, 1):
            a0, a1 = a + 0.05, a + 2 * math.pi / n - 0.05
            r1, r2 = 130 * f, 50 * f
            b += path(f'M{cx + dx + r1 * math.cos(a0):.1f},{cy + dy + r2 * math.sin(a0):.1f} A{r1:.1f},{r2:.1f} 0 0 1 {cx + dx + r1 * math.cos(a1):.1f},{cy + dy + r2 * math.sin(a1):.1f}', INK, 1.5)
        for aa in (a + 0.05, a + 2 * math.pi / n - 0.05):
            b += line(cx + dx, cy + dy, cx + dx + 130 * math.cos(aa), cy + dy + 50 * math.sin(aa), INK, 2.6)
        mid = a + math.pi / n
        b += line(cx + dx + 30 * math.cos(mid), cy + dy + 12 * math.sin(mid), cx + dx + 100 * math.cos(mid), cy + dy + 40 * math.sin(mid), GOLD, 3)
    b += f'<circle cx="{cx}" cy="{cy}" r="9" stroke="{GOLD}" stroke-width="2" fill="#fff"/>'
    return svg(320, 220, b)

def step_pivot(posts=1):
    b = ground(10, 330, 210) + hole(60, 210, 50, 22, 26)
    b += line(70, 222, 230, 100, INK, 7) + line(70, 222, 230, 100, '#EDE3D3', 4)
    b += cone_frame(250, 60, 70, 18, 120, 2, 6, INK, 1.4)
    b += curved_arrow(250, 180, 120, 120, 40)
    return svg(340, 250, b)

def step_tilt_acapulco():
    b = ground(10, 330, 215) + hole(60, 215, 44, 20, 22) + hole(170, 215, 44, 20, 22)
    b += line(66, 222, 180, 110, INK, 6) + line(176, 222, 250, 120, INK, 6)
    b += cone_frame(240, 70, 80, 20, 130, 2, 6, INK, 1.4)
    b += curved_arrow(280, 190, 140, 150, 30) + person(300, 215, 110)
    return svg(340, 250, b)

def step_level_posts():
    b = ground(10, 330, 200)
    for x, h in ((60, 70), (130, 60), (210, 60), (280, 70)):
        b += mast(x, h, 200, 10)
    b += cone_frame(170, 10, 140, 24, 64, 2, 8, MUTED, 1.2)
    b += level(170, 80, 80) + text(170, 225, 'niveau · écarts · aplomb', 12, GOLD)
    return svg(340, 235, b)

# ---------- Chaume ----------
def chaume_unbox():
    b = tile(40, 50, 120, 70) + arrow(200, 40, 200, 90) + text(210, 70, 'crochets en haut', 12, INK, 'start')
    return svg(320, 150, b)
def chaume_row1():
    b = cone_frame(160, 20, 130, 30, 120, 3, 8, MUTED, 1.2)
    import math
    for k in range(6):
        t = math.pi * (0.1 + 0.8 * k / 5)
        x = 160 - 130 * math.cos(t); y = 120 + 30 * math.sin(t)
        b += path(f'M{x - 18},{y - 10} L{x - 22},{y + 20} L{x + 22},{y + 20} L{x + 18},{y - 10} Z', GOLD, 1, STRAW)
    b += text(160, 175, '1re rangée sur le cercle le plus bas', 12, GOLD)
    return svg(320, 185, b)
def chaume_cut():
    b = tile(30, 40, 110, 60, True) + tile(150, 40, 110, 60, True)
    b += line(240, 30, 240, 110, GOLD, 1.5, '4 3') + path('M250,20 l24,-10 l4,8 l-24,10 z', INK, 1.4, '#fff') + text(160, 135, 'recouper l’excédent, garder l’attache', 12, INK)
    return svg(320, 150, b)
def chaume_rows():
    return svg(320, 200, thatch(160, 50, 130, 30, 160, 3) + arrow(300, 170, 300, 60) + text(292, 190, 'du bas vers le haut', 11, GOLD, 'end'))
def chaume_cone():
    b = thatch(160, 70, 130, 30, 170, 3)
    b += path('M130,20 L160,-4 L190,20 Q160,28 130,20 Z', GOLD, 1.2, '#C99A3C') + arrow(160, 30, 160, 58)
    return svg(320, 200, '<g transform="translate(0,14)">' + b + '</g>')
