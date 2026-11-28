import sys, re
sys.path.insert(0, '/home/user/Claude/.claude/skills/pitch-deck')
sys.dont_write_bytecode = True
from deckbuild import *
M = 120
FONTS = """<style>
@font-face{font-family:'League Spartan';font-weight:700;src:url('../assets/LeagueSpartan-Bold.ttf')}
@font-face{font-family:'Inter';font-weight:400;src:url('../assets/Inter-Regular.ttf')}
</style>"""

def base(page, titel, sub=None):
    els = [pic('assets/bg.png', 0, 0, 1920, 1080),
           text(M, 92, 1920 - 2 * M, 120, titel, font=HEAD, size=88, bold=True, color=NAVY, align='center', ls=1.0)]
    if sub:
        els.append(text(M, 214, 1920 - 2 * M, 50, sub, size=36, color=INK500, align='center'))
    return els

def foot_(page):
    # Eduface | Academica rechtsonder, zoals in het Windesheim-deck
    return [pic('assets/academica.png', 1384, 918, 204, 45),
            rect(1608, 912, 1, 58, 'B9C9D0'),
            pic('assets/logo_navy.png', 1630, 918, 170, 46),
            text(1700, 1000, 100, 36, str(page), size=24, color='7E96A1', align='right')]

def s_titel():
    # witte kaart met beide logo's, zoals de openingsslide van het Windesheim-deck
    cw, ch = 1120, 300
    cx, cy = (1920 - cw) / 2, 262
    els = [pic('assets/bg.png', 0, 0, 1920, 1080), rect(cx, cy, cw, ch, WHITE, r=44)]
    lh = 92
    ew = lh * 2596 / 703
    aw = lh * 850 / 186 * 0.96
    ah = aw * 186 / 850
    gap = 84
    total = ew + gap + 1 + gap + aw
    x0 = cx + (cw - total) / 2
    y0 = cy + (ch - lh) / 2
    els += [pic('assets/academica-wit.png', x0, cy + (ch - ah) / 2, aw, ah),
            rect(x0 + aw + gap, y0 - 14, 1, lh + 28, 'D5DFE3'),
            pic('assets/logo_navy.png', x0 + aw + gap + 1 + gap, y0, ew, lh)]
    els += [text(M, 640, 1920 - 2 * M, 130, 'Testochtend Eduface', font=HEAD, size=96, bold=True,
                 color=NAVY, align='center', ls=1.0)]
    return els

def s_formulier(page=6):
    # inner kaart 1668x295 (incl. witte rand) -> 1680 breed, schaal 1.0072
    sc = 1680 / 1668
    w, h = (1668 + 200) * sc, (295 + 200) * sc
    x, y = M - 100 * sc, 540 - (295 * sc) / 2 - 100 * sc + 30
    return base(page, 'Edge case', 'Beoordelingsformulier Lessenserie uitgewerkt') + [pic('assets/formulier-ontwerpen.png', x, y, w, h)] + foot_(page)

def s_stijlen(page=7):
    sc = 1.4
    w, h = (752 + 200) * sc, (356 + 200) * sc
    x, y = 960 - (752 * sc) / 2 - 100 * sc, 540 - (356 * sc) / 2 - 100 * sc + 40
    return base(page, 'Beoordelingsopties') + [pic('assets/stijlen-drie.png', x, y, w, h)] + foot_(page)

def write(els, name):
    out = render_html(els, f'preview/{name}.html', prefix='../')
    h = open(out, encoding='utf-8').read()
    h = re.sub(r'<link href="https://fonts[^>]*>', FONTS, h)
    open(out, 'w', encoding='utf-8').write(h)

if __name__ == '__main__':
    write(s_titel(), 'titel')
    write(s_formulier(), 'edge-1-formulier')
    write(s_stijlen(), 'edge-2-stijlen')
    print('ok')
