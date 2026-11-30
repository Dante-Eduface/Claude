import sys, re
sys.path.insert(0, '/home/user/Claude/.claude/skills/pitch-deck')
sys.dont_write_bytecode = True
from deckbuild import *
M = 120
from PIL import Image as _Img
def fit(path, x, y, w=None, h=None):
    iw, ih = _Img.open(path).size
    if h is not None: w = h * iw / ih
    else: h = w * ih / iw
    return pic(path, x, y, w, h)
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
    # Academica links, Eduface rechts, met een verticaal lijntje ertussen (afgesproken 28-11-2026)
    return [fit('assets/academica.png', 1358, 918, h=44),
            rect(1608, 912, 1, 58, 'B9C9D0'),
            fit('assets/logo_navy.png', 1630, 918, h=46),
            text(1700, 1000, 100, 36, str(page), size=24, color='7E96A1', align='right')]

def foot_dark(page):
    return [fit('assets/academica-diapositief.png', 1358, 918, h=44),
            rect(1608, 912, 1, 58, '4A6573'),
            fit('assets/eduface-wit.png', 1634, 918, h=46),
            text(1700, 1000, 100, 36, str(page), size=24, color='7F98A5', align='right')]

def s_titel():
    # navy slide, wit logopaar: Academica links, Eduface rechts
    h = 96
    aw = h * 1648 / 320
    ew = h * 0.94 * 0 + (h * _Img.open('assets/eduface-wit.png').size[0] / _Img.open('assets/eduface-wit.png').size[1])
    gap = 84
    total = aw + gap + 1 + gap + ew
    x0 = (1920 - total) / 2
    y0 = 330
    els = [rect(0, 0, 1920, 1080, NAVY),
           fit('assets/academica-diapositief.png', x0, y0, h=h),
           rect(x0 + aw + gap, y0 - 10, 1, h + 20, '4A6573'),
           fit('assets/eduface-wit.png', x0 + aw + gap + 1 + gap, y0, h=h)]
    els += [text(M, 560, 1920 - 2 * M, 130, 'Testochtend Eduface', font=HEAD, size=96, bold=True,
                 color=WHITE, align='center', ls=1.0)]
    return els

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
