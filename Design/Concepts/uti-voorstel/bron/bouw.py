"""UTI business case, managementversie (6 pagina's, Letter, Engels), gebouwd met de skill business-case-maken.

Cijfers komen uit GTM/Accounts/uti/business-case-berekening.xlsx (gecachte waarden).
Gebruik:  python3 -I bouw.py <werkmap> <uit.pdf>
Vereist:  openpyxl, node + playwright, pdfunite (poppler). Fonts: Design/Merk/fonts in ~/.fonts.
"""
import os, re, subprocess, sys
from pathlib import Path
import openpyxl

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(HERE.parent / "motor"))
from bouwstenen import *  # noqa

WORK = Path(sys.argv[1]).resolve(); OUT = Path(sys.argv[2]).resolve()
MODEL = ROOT / "GTM/Accounts/uti/business-case-berekening.xlsx"
EDU = ROOT / "Design/Merk/logos/logo_navy.png"
UTI = HERE / "uti-logo.png"
DATE = "21 Dec 2026"

# ------------------------------------------------------------------ cijfers uit het model
wb = openpyxl.load_workbook(MODEL, data_only=True)
A, B, M, R = wb["Aannames"], wb["Berekening"], wb["Samenvatting"], wb["Rooster"]
S, D_, RATE, STUD, PRICE = A["B5"].value, A["B6"].value, A["B7"].value, A["B9"].value, A["B10"].value
G, RED = A["B22"].value, A["B23"].value
SHARE = B["B5"].value
SEC1, SEC2, SEC3 = B["B12"].value, B["B13"].value, B["B14"].value
TOTAL_H = B["B16"].value
LICENSED, COST = B["B30"].value, B["B31"].value
WIN = R["H35"].value
LOW = dict(h=M["B14"].value, v=M["B15"].value, x=M["B18"].value, r=M["B6"].value)
EXP = dict(h=M["C14"].value, v=M["C15"].value, x=M["C18"].value, r=M["C6"].value)
HIGH = dict(h=M["D14"].value, v=M["D15"].value, x=M["D18"].value, r=M["D6"].value)
DD, TD = SEC2 / 2, SEC3 / 3
INSTR_DAYS = (DD + TD) * D_
NEED_H = COST / RATE
NEED_MIN = NEED_H / INSTR_DAYS * 60
for c in (LOW, EXP, HIGH):
    c["min"] = c["h"] / INSTR_DAYS * 60
assert abs(COST - 79200) < 1 and abs(LICENSED - 2200) < 1, (COST, LICENSED)

def r100(x): return int(abs(x) / 100 + 0.5) * 100
def h10(x): return f"{int(x / 10 + 0.5) * 10:,}"
def usd(x): return f"${r100(x):,}"
def net(v): d = r100(v) - r100(COST); return f"+${d:,}" if d >= 0 else f"-${abs(d):,}"
def pc(x): return f"{round(x * 100)}%"

def hb(lbl, hrs, top, val, on=False, off=False, out=False):
    w = hrs / top * 100
    cls = "hbar" + (" on" if on else "") + (" off" if off else "")
    fill = f'<div class="fill{" out" if out else ""}" style="width:{w:.2f}%"></div>'
    return f'<div class="{cls}"><span>{lbl}</span><div class="track">{fill}</div><b>{val}</b></div>'

def foot(n, total=6):
    return (f'<div class="foot"><div class="logos"><img src="{UTI}"><img src="{EDU}"></div>'
            f'<span>Draft for validation by UTI, {DATE}</span><span class="sp"></span><span>{n} / {total}</span></div>')

def write(name, body):
    page(str(WORK), name, body)
    p = WORK / f"{name}.html"
    t = p.read_text()
    t = t.replace('lang="nl"', 'lang="en"').replace('Restrisico laag tot middel', 'Residual risk low to medium').replace('Restrisico middel', 'Residual risk medium')
    t = re.sub(r'<link href="https://fonts[^>]*>', '', t)
    t = t.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="uti.css">')
    n = int(name.split("-")[0])
    t = t.replace("</body>", foot(n) + "</body>")
    p.write_text(t)

# ------------------------------------------------------------------ pagina's
# 01 Proposal
write("1-proposal", f'''
<h1>Proposal</h1>
<p class="lead">Eduface is an educational AI model, developed with universities around the world, that gives feedback on student work. Per criterion it proposes a score and a comment. UTI decides how much human review each proposal gets. This case starts with HVAC, where UTI Operations shared the numbers.</p>
<div class="label" style="margin-top:9mm">The question this answers</div>
<p class="statement" style="margin-top:2mm">How does HVAC keep grading inside the shift schedule as the program grows?</p>
<div class="stack" style="margin-top:10mm"><div class="duo">
  <section class="card tertiary"><div class="label">Grading today</div><div class="num" style="margin-top:3mm">{h10(TOTAL_H)} h</div><p class="desc">A year, all HVAC sections, at 45 minutes per section a day (UTI estimate: 30 to 60)</p></section>
  <section class="card primary"><div class="label">With Eduface</div><div class="num" style="margin-top:3mm">${PRICE:.0f}</div><p class="desc">per student per month. In HVAC that is {usd(COST)} a year for {LICENSED:,.0f} students</p></section>
</div></div>''')

# 02 Challenge (dark)
write("2-challenge", f'''
<h1>Challenge</h1>
<div class="stack">
  <section class="card primary">{ttl("users","HVAC more than tripled in a year")}
    <div class="hbars wide">{hb("Sections per start, Oct 2025", 29, 98, "about 29")}{hb("Sections per start, Oct 2026", 98, 98, "about 98", on=True)}</div>
    <div class="hbars wide" style="margin-top:3mm">{hb("Instructors per start, Oct 2025", 22, 67, "22")}{hb("Instructors per start, Oct 2026", 67, 67, "67", on=True)}</div>
    <div class="hbars wide" style="margin-top:3mm">{hb("Instructors with 2-3 sections, Oct 2025", 14, 42, "14%")}{hb("Instructors with 2-3 sections, Oct 2026", 42, 42, "42%", on=True)}</div>
  </section>
  <section class="card secondary">{ttl("clock","Two and three sections do not fit the schedule")}
    <div class="hbars wide">{hb("Two sections, time scheduled", 65, 135, "65 min")}{hb("Two sections, grading needed", 90, 135, "90 min", on=True)}{hb("Three sections, grading needed", 135, 135, "135 min", on=True)}</div>
    <p class="small" style="margin-top:3mm">Two sections is 54% of sections and three is 6%. Three sections have no fixed limit scheduled, so all of it falls outside. Needed time is 45 minutes per section.</p>
  </section>
</div>
<p class="small" style="margin-top:6mm">Sources: UTI Operations, 10 and 13 Nov 2026; HVAC data export; UTI example shift schedules. Grading time per section is a UTI estimate and is not tracked.</p>''')

# 03 Return
bars = (hb("Grading today", TOTAL_H, TOTAL_H, f"{h10(TOTAL_H)} h")
        + hb("High case", HIGH["h"], TOTAL_H, f"{h10(HIGH['h'])} h", on=True)
        + hb("Expected case", EXP["h"], TOTAL_H, f"{h10(EXP['h'])} h", on=True)
        + hb("Low case", LOW["h"], TOTAL_H, f"{h10(LOW['h'])} h", on=True)
        + hb("Needed to cover the licence", NEED_H, TOTAL_H, f"{h10(NEED_H)} h", out=True))
write("3-return", f'''
<h1>Return</h1>
<div class="stack">
  <section class="card primary">{ttl("chart","Hours freed, a year")}
    <div class="hbars wide">{bars}</div>
    <p class="small" style="margin-top:3mm">All HVAC sections, valued at ${RATE:.0f} an instructor hour. The outlined bar is the hours needed to cover the licence.</p>
  </section>
  <section class="card tertiary">{ttl("scale","Three cases")}
    <table class="t cols3"><tr><th></th><th>Low</th><th>Expected</th><th>High</th></tr>
      <tr><td>Hours valued</td><td class="sm">Grading outside scheduled hours</td><td class="sm">All hours freed in 2 and 3 section shifts</td><td class="sm">Same as Expected</td></tr>
      <tr><td>Time the tool takes off</td><td>{pc(LOW['r'])}</td><td>{pc(EXP['r'])}</td><td>{pc(HIGH['r'])}</td></tr>
      <tr><td>Value a year</td><td>{usd(LOW['v'])}</td><td>{usd(EXP['v'])}</td><td>{usd(HIGH['v'])}</td></tr>
      <tr><td>Licence a year</td><td>{usd(COST)}</td><td>{usd(COST)}</td><td>{usd(COST)}</td></tr>
      <tr class="key"><td>Net a year</td><td>{net(LOW['v'])}</td><td>{net(EXP['v'])}</td><td>{net(HIGH['v'])}</td></tr>
      <tr class="key"><td>Back per $1</td><td>${LOW['x']:.2f}</td><td>${EXP['x']:.2f}</td><td>${HIGH['x']:.2f}</td></tr>
    </table>
  </section>
</div>
<p class="note" style="margin-top:5mm">Expected and High count the hours freed as capacity, valued at what an instructor hour costs. They turn into lower payroll when UTI changes overtime, hiring or shifts. High is a bullish case, not a target.</p>''')

# 04 Investment (dark)
write("4-investment", f'''
<h1>Investment</h1>
<div class="stack">
  <section class="card primary">
    <div class="num">${PRICE:.2f}</div>
    <p class="desc">per student per month · annual licence, based on average active students across the year</p>
    <div class="panel"><div class="strong">The licence follows the students</div>
      <div class="small">No tiers, no extra tool fee. The cost moves with the number of active students.</div></div>
    <div class="panel"><div class="strong">In HVAC: {usd(COST)} a year</div>
      <div class="small">{LICENSED:,.0f} students* × ${PRICE:.2f} × 12 months</div></div>
  </section>
  <section class="card secondary">{ttl("flag","Pays for itself at about 17 minutes a day")}
    <p class="desc">That is {h10(NEED_H)} hours a year at ${RATE:.0f}, per instructor with two or three sections. The cases assume more:</p>
    <div class="hbars wide">{hb("Needed to cover the licence", NEED_MIN, HIGH['min'], f"{NEED_MIN:.0f} min", out=True)}{hb("Low case assumes", LOW['min'], HIGH['min'], f"{LOW['min']:.0f} min", on=True)}{hb("Expected case assumes", EXP['min'], HIGH['min'], f"{EXP['min']:.0f} min", on=True)}{hb("High case assumes", HIGH['min'], HIGH['min'], f"{HIGH['min']:.0f} min", on=True)}</div>
  </section>
</div>
<p class="small" style="margin-top:6mm">* HVAC today: 100 sections a day × 22 students per section. Minutes are per instructor with two or three sections, per day.</p>''')

# 05 Risks
write("5-risk", f'''
<h1>Risk</h1>
<div class="stack tight">
{risk("Saved time is not saved money", ["Low counts only grading outside scheduled hours", "Expected and High are shown as capacity at instructor-hour cost", "UTI Operations confirms how these hours are paid"], "Middel")}
{risk("Grading time is an estimate", ["UTI's 30 to 60 minutes per section is not tracked", "A control group logs grading time before and during the pilot", "The result is rerun in the model with measured numbers"], "Middel")}
{risk("Review depth will differ per instructor", ["UTI approves the model's instructions once, at organisation level. Instructors run the checks on the AI's proposals", "Some instructors will approve every proposal. Others will check a sample, to see whether the model understood the assignment", "Eduface does not recommend sampling, but expects it to happen. The pilot measures review time per section"], "Middel")}
{risk("The tool must take enough time off", [f"Eduface assumes {pc(RED)}, tested in the pilot", "Time the instructor still spends reviewing stays in the numbers", "How much time is saved depends on how deeply UTI reviews"], "Laag tot middel")}
</div>''')

# 06 Next steps (dark)
write("6-next-steps", f'''
<h1>Next steps</h1>
<div class="stack">
  <section class="card primary">{ttl("rocket","What the pilot measures")}
    <table class="t" style="margin-top:3mm"><tr><th style="text-align:left">Measure</th><th style="text-align:left;padding-left:4mm">Tests</th></tr>
      <tr><td style="color:var(--accent);font-weight:600">Grading time per section</td><td style="text-align:left;padding-left:4mm">The 45 minutes and the {pc(RED)} (High: {pc(HIGH['r'])})</td></tr>
      <tr><td style="color:var(--accent);font-weight:600">Grading outside scheduled hours</td><td style="text-align:left;padding-left:4mm">The gap of about 25 minutes in two section shifts</td></tr>
      <tr><td style="color:var(--accent);font-weight:600">Review time per section</td><td style="text-align:left;padding-left:4mm">Proposals approved in full against proposals sampled, and the time each takes</td></tr>
      <tr><td style="color:var(--accent);font-weight:600">Pay rules, two and three sections</td><td style="text-align:left;padding-left:4mm">Paid time or not, and the rate</td></tr>
    </table>
  </section>
  <section class="card secondary">{ttl("chat","Decision rule")}
    <p class="desc">The licence pays for itself if the pilot shows about {NEED_MIN:.0f} minutes a day less paid or overtime grading per instructor with two or three sections.</p>
  </section>
  {todo("Dates for the pilot and the next meetings are not in the calendar yet. Please add the steps you want to see here, with who and when.", label="Open point")}
</div>''')

# ------------------------------------------------------------------ renderen
fonts = Path.home() / ".fonts"; fonts.mkdir(exist_ok=True)
for f in (ROOT / "Design/Merk/fonts").glob("*.ttf"):
    (fonts / f.name).write_bytes(f.read_bytes())
subprocess.run(["fc-cache", "-f"], capture_output=True)
subprocess.run(["cp", str(HERE / "uti.css"), str(WORK)], check=True)
pdfs = []
for h in sorted(WORK.glob("[0-9]-*.html")):
    pdf = h.with_suffix(".pdf")
    subprocess.run(["node", str(HERE / "render.js"), str(h), str(pdf)], check=True)
    pdfs.append(str(pdf))
subprocess.run(["pdfunite", *pdfs, str(OUT)], check=True)
print("PDF:", OUT, len(pdfs), "pages")
