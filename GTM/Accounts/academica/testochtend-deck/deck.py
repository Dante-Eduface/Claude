import sys
sys.dont_write_bytecode = True
sys.path.insert(0, '.')
from build import *          # deckbuild, M, base, foot_, s_titel, write
from PIL import ImageFont

AMBER_TXT = 'B26A00'
_F = ImageFont.truetype('assets/Inter-Regular.ttf', 100)
def tw(t, size): return _F.getlength(t) * size / 100

DASH_URL = ('https://ent-dev.eduface.me/courses/cd10dfdd-2832-4c5b-a12a-290fe9a75f9c'
            '?view=statistics&statsTab=overview&statsAssignment=605d4bd4-434a-4926-8345-70479f9a4037')
COURSE_URL = 'https://ent-dev.eduface.me/courses/cd10dfdd-2832-4c5b-a12a-290fe9a75f9c'

def dark_base(titel, sub=None):
    els = [rect(0, 0, 1920, 1080, NAVY),
           text(M, 92, 1920 - 2 * M, 120, titel, font=HEAD, size=88, bold=True, color=WHITE, align='center', ls=1.0)]
    if sub:
        els.append(text(M, 214, 1920 - 2 * M, 50, sub, size=36, color='9FB6C1', align='center'))
    return els

def page_dark(n):
    return [text(1700, 1000, 100, 36, str(n), size=24, color='7F98A5', align='right')]

PILL_W = 372
def pill(y, dark=False, label='Open in Eduface  ↗'):
    x = 960 - PILL_W / 2
    return [rect(x, y, PILL_W, 72, WHITE if dark else NAVY, r=36),
            text(x, y + 17, PILL_W, 44, label, size=30, color=NAVY if dark else WHITE, align='center')]

def shot(path, inner_w, inner_h, sc, cx, top):
    """screenshotkaart met 100px schaduwrand; inner_* is de kaart zelf"""
    return pic(path, cx - (inner_w * sc) / 2 - 100 * sc, top - 100 * sc, (inner_w + 200) * sc, (inner_h + 200) * sc)

def chip(x, y, label, fill=None, color=NAVY, outline=False, size=32, pad=32, h=64):
    w = tw(label, size) + 2 * pad
    if outline:
        els = [rect(x, y, w, h, 'B9C9D0', r=h / 2), rect(x + 3, y + 3, w - 6, h - 6, WHITE, r=h / 2 - 3)]
    else:
        els = [rect(x, y, w, h, fill, r=h / 2)]
    els.append(text(x, y + (h - size * 1.15) / 2, w, size * 1.2, label, size=size, color=color, align='center'))
    return els, w

def lerp(c1, c2, t):
    a = [int(c1[i:i + 2], 16) for i in (0, 2, 4)]; b = [int(c2[i:i + 2], 16) for i in (0, 2, 4)]
    return ''.join('%02X' % round(a[i] + (b[i] - a[i]) * t) for i in range(3))

# ---------------------------------------------------------------- slides
def s_programma(page=2):
    els = base(page, 'Programma')
    items = [('tandwiel', 'Modelinstructies'), ('gesprek', 'Snelle opmerkingen'), ('wisselend', 'Edge case'),
             ('variatie', 'Consistency dashboard'), ('usercheck', 'Zelf aan de slag')]
    for i, (ic, lab) in enumerate(items):
        y = 262 + i * 124
        els += [rect(480, y, 960, 104, WHITE, r=30),
                pic(f'assets/icon-{ic}-navy.png', 480 + 40, y + 24, 56, 56),
                text(480 + 136, y + 29, 760, 56, lab, font=HEAD, size=48, bold=True, color=NAVY, align='left', ls=1.0)]
    return els + foot_(page)

def s_modelinstructies(page=3):
    els = base(page, 'Modelinstructies')
    sc = 0.64
    els += [shot('assets/modelinstructies.png', 1480, 792, sc, 120 + 1480 * sc / 2, 300)]
    x0, xr = 1160, 1800
    y = 352
    for kop, items, filled in [('Vooral invloed op', ['Toon', 'Lengte', 'Lof', 'Openingszin'], True),
                               ('Weinig invloed op', ['Het niveau', 'Wat Eduface vindt'], False)]:
        els.append(text(x0, y, xr - x0, 48, kop, font=HEAD, size=38, bold=True, color=NAVY, align='left', ls=1.0))
        cy, cx = y + 66, x0
        for it in items:
            w = tw(it, 32) + 64
            if cx + w > xr:
                cx, cy = x0, cy + 78
            e, w = chip(cx, cy, it, fill=NAVY if filled else None, color=WHITE if filled else NAVY, outline=not filled)
            els += e; cx += w + 14
        y = cy + 64 + 70
    return els + foot_(page)

SNELLE = [('Controleer spelling', 'Lees deze zin na op spelling en congruentie.'),
          ('Bron ontbreekt', 'Voeg een bronverwijzing toe (auteur, jaar) en neem de bron op in de literatuurlijst.'),
          ('Onderbouw met data', 'Onderbouw dit met concrete cijfers en leg uit wat ze betekenen.')]

def s_snelle(page=4):
    els = dark_base('Snelle opmerkingen')
    els += [shot('assets/snelle.png', 1016, 848, 0.66, 458, 290)]
    x0, w = 900, 900
    els += [rect(x0, 372, 230, 44, TINT_A, r=22),
            text(x0, 380, 230, 32, 'Voorbeelden', size=24, color=AMBER_TXT, align='center')]
    for i, (t, tx) in enumerate(SNELLE):
        y = 432 + i * 116
        els += [rect(x0, y, w, 104, '0A2C3B', r=24),
                text(x0 + 32, y + 14, w - 64, 38, t, font=HEAD, size=30, bold=True, color=WHITE, align='left', ls=1.0),
                text(x0 + 32, y + 56, w - 64, 40, tx, size=22, color='B9CBD3', align='left', ls=1.25)]
    return els + page_dark(page)

def s_formulier(page=5):
    els = base(page, 'Edge case', 'Beoordelingsformulier Lessenserie ontwerpen')
    els += [shot('assets/formulier-ontwerpen.png', 1854, 586, 1680 / 1854, 960, 300)]
    return els + foot_(page)

LEVEL = {'Onvoldoende': dict(outline=True, color=NAVY),
         'Voldoende': dict(fill='DCE6EA', color=NAVY),
         'Goed': dict(fill='B5C7CF', color=NAVY),
         'Uitstekend': dict(fill=NAVY, color=WHITE)}

def s_opties(page=6):
    els = base(page, 'Beoordelingsopties')
    sc, top = 1.1, 300
    els += [shot('assets/stijlen-drie.png', 752, 356, sc, 120 + 752 * sc / 2, top)]
    centers = [top + c * sc for c in (72, 186, 298)]
    x0 = 1000
    for cy, levels in [(centers[0], ['Onvoldoende', 'Voldoende']),
                       (centers[1], ['Onvoldoende', 'Voldoende', 'Goed', 'Uitstekend'])]:
        cx = x0
        for lv in levels:
            e, w = chip(cx, cy - 32, lv, size=30, pad=24, **LEVEL[lv]); els += e; cx += w + 12
    cx = x0
    for i in range(10):
        f = lerp('E7EEF0', '002333', i / 9)
        e, w = chip(cx, centers[2] - 32, str(i + 1), fill=f, color=NAVY if i < 6 else WHITE, pad=0, h=64)
        # cirkel van 64 breed
        els += [rect(cx, centers[2] - 32, 64, 64, f, r=32),
                text(cx, centers[2] - 32 + 14, 64, 40, str(i + 1), size=30, color=NAVY if i < 6 else WHITE, align='center')]
        cx += 64 + 12
    return els + foot_(page)

def s_dashboard(page=7):
    els = base(page, 'Consistency dashboard')
    els += [rect(1590, 236, 210, 44, TINT_A, r=22),
            text(1590, 244, 210, 32, 'Voorbeeld', size=24, color=AMBER_TXT, align='center')]
    els += [shot('assets/dashboard-shot.png', 1020, 668, 0.82, 960, 262)]
    return els + pill(852) + foot_(page)

def s_vragen(page=8):
    els = dark_base('Vier vragen')
    vragen = ['Komt Eduface overeen met jullie beoordeling?', 'Waar is Eduface beter?',
              'Waar zit te veel ruis?', 'Wat kan Eduface niet?']
    for i, v in enumerate(vragen):
        y = 300 + i * 150
        els += [text(390, y, 100, 90, str(i + 1), font=HEAD, size=84, bold=True, color='E07B00', align='left', ls=1.0),
                text(500, y + 18, 1300, 80, v, font=HEAD, size=52, bold=True, color=WHITE, align='left', ls=1.0)]
    return els + page_dark(page)

def s_zelf(page=9):
    els = dark_base('Zelf aan de slag', 'Zie de feedback die Eduface gegeven heeft')
    els += [shot('assets/opdrachten.png', 1838, 957, 0.64, 960, 292)]
    return els + pill(930, dark=True) + page_dark(page)

SLIDES = [('titel', s_titel), ('programma', s_programma), ('modelinstructies', s_modelinstructies),
          ('snelle', s_snelle), ('edge-1-formulier', s_formulier), ('edge-2-stijlen', s_opties),
          ('dashboard', s_dashboard), ('vragen', s_vragen), ('zelf', s_zelf)]
LINKS = {6: (852, DASH_URL), 8: (930, COURSE_URL)}      # slide-index (0-based): (y van de knop, url)

def build_pptx(path):
    from pptx import Presentation
    render_pptx([fn() for _, fn in SLIDES], path)
    prs = Presentation(path)
    for idx, (y, url) in LINKS.items():
        x0, x1 = 960 - PILL_W / 2, 960 + PILL_W / 2
        E = lambda px: int(round(px * PX))
        for shp in prs.slides[idx].shapes:
            if (shp.left >= E(x0) - 5 and shp.left + shp.width <= E(x1) + 5 and
                    shp.top >= E(y) - 5 and shp.top + shp.height <= E(y + 72) + 5):
                shp.click_action.hyperlink.address = url
    prs.save(path)
    bad = []
    for i, sl in enumerate(prs.slides, 1):
        for s in sl.shapes:
            if s.left < 0 or s.top < 0 or s.left + s.width > prs.slide_width or s.top + s.height > prs.slide_height:
                bad.append((i, s.shape_id))
    return bad

if __name__ == '__main__':
    for name, fn in SLIDES:
        write(fn(), name)
    print('html ok')
