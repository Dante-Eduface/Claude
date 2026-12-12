#!/usr/bin/env python3
"""Vult geldplan.html met dagdata uit ABN-exports en schrijft de publiceerbare pagina.

De repo-versie van geldplan.html bevat bewust geen transactieregels (besluit
19-09-2026). Dit script leest de exports, categoriseert ze, en zet het resultaat
in een kopie die gepubliceerd wordt. Die kopie blijft buiten de repo.

Gebruik:  python3 bouw.py <map-met-exports> [uitvoer.html] [--basis <pagina.html>]
Leest .TAB (ABN tabgescheiden) en .STA (MT940).

--basis leest de aDAG uit een al gevulde pagina en mengt de nieuwe exports
erin, per dag. Nodig omdat de uploadmap wordt opgeschoond: op 30-11-2026 was
de jaarhistorie van achttien maanden weg en bleef er een export van negentien
dagen over. De gepubliceerde pagina is daarmee de enige duurzame opslag van de
dagdata, want transactieregels mogen de repo niet in (besluit 19-09-2026).
"""
import re, sys, json, glob, pathlib, collections

VAST = {'NS', 'Huur aan je moeder', 'Zorgpremie', 'Trainmore'}
# Eenmalig: hoort niet in het leefgeld van 497 per maand. Een vliegticket, geld
# terug naar familie, een aflossing of de jaarlijkse tandarts zijn doelgeld.
# Zonder deze splitsing was september 2.379 "leefgeld", inclusief de vlucht van
# 947 en de 950 aan zijn vader.
EENMALIG = {'Vliegticket', 'Reis', 'Familie', 'DUO (studieschuld)',
            'Tandarts (Infomedics)'}
BOOD = {'Lidl', 'Dirk', 'Medina', 'Albert Heijn', 'AH to go', 'Jumbo', 'Picnic',
        'Hoogvliet', 'Bakker', 'Vomar', 'Kruidvat', 'Etos', 'Action', 'Apotheek',
        'Primera', 'HEMA', 'Digros'}
# volgorde telt: de eerste treffer wint
NAAM = [('ns groep', 'NS'), ('ns reizigers', 'NS'), ('nl56deut0265186420', 'NS'),
        ('nl03zzz301243580000', 'NS'), ('lindeborg', 'Huur aan je moeder'),
        ('zorg en zeker', 'Zorgpremie'), ('zorgverzekeraar', 'Zorgpremie'),
        ('trainmore', 'Trainmore'), ('geldmaat', 'Contant opgenomen'),
        ('gea, betaalpas', 'Contant opgenomen'),
        ('lidl', 'Lidl'), ('dirk', 'Dirk'), ('medina', 'Medina'),
        ('albert heijn', 'Albert Heijn'), ('ah to go', 'AH to go'), ('jumbo', 'Jumbo'),
        ('picnic', 'Picnic'), ('hoogvliet', 'Hoogvliet'), ('tercih', 'Bakker'),
        ('vomar', 'Vomar'), ('kruidvat', 'Kruidvat'), ('etos', 'Etos'),
        ('action', 'Action'), ('apotheek', 'Apotheek'), ('primera', 'Primera'),
        ('hema', 'HEMA'), ('bol.co', 'bol.com'), ('tango', 'Tanken'),
        ('dienst uitvoering onderwijs', 'DUO (studieschuld)'),
        ('duo hoofdrekening', 'DUO (studieschuld)'),
        ('torbed', 'Familie'), ('van gessel', 'Jeroen'),
        ('lufthansa', 'Vliegticket'), ('klm', 'Vliegticket'),
        ('corendon', 'Reis'), ('booking', 'Reis'), ('airbnb', 'Reis'),
        ('fair amusement', 'Kermis'), ('lib festival', 'Festival'),
        ('voetballen', 'Voetballen'), ('goede schaar', 'Kleermaker'),
        ('she ceo', 'She CEO'), ('north end', 'Café'), ('kraantj', 'Café'),
        ('copa', 'Café'), ('hasta la vista', 'Café'), ('oliebollen', 'Oliebollen'),
        ('one hundred', 'Café'), ('sinai', 'Steakhouse'), ('digros', 'Digros'),
        ('gofast', 'Fietsenwinkel'), ('tivoli', 'TivoliVredenburg'),
        ('nl34abna0243240058', 'Tandarts (Infomedics)'),
        ('infomedics', 'Tandarts (Infomedics)'), ('zalando', 'Zalando'),
        ('bruna', 'Bruna'), ('tikkie', 'Tikkie'), ('klm', 'KLM'),
        ('paylogic', 'Tickets'), ('bol.com', 'bol.com')]
# eigen rekeningen: overboekingen hiertussen zijn geen uitgave
# Eigen rekeningen en eigen beleggingsrekeningen: een overboeking hiernaartoe is
# sparen of beleggen, geen uitgave. 0147953219 is het oude DIRECT SPAREN-potje,
# de DE- en TRBK-nummers zijn Trade Republic (incl. drie teruggeboekte pogingen
# in juni en juli 2026, en de mislukte 159 van 08-08 die op 06-09 terugkwam).
EIGEN = ['0882235753', '0884479609', '0118499882', '0142509299', '0147953219',
         'de71502109007021460375', 'de21502109000220191427',
         'de87100123450909549601', 'nl48trbk0909549611']
BETAAL = '882235753'

num = lambda s: float(s.replace('.', '').replace(',', '.'))
clean = lambda s: re.sub(r'\s+', ' ', s).strip()


def lees(map_):
    """Alle mutaties uit .TAB en .STA, ontdubbeld over elkaar overlappende exports."""
    recs = []
    for f in glob.glob(f'{map_}/*.TAB'):
        for regel in open(f, encoding='latin-1'):
            k = regel.rstrip('\n').split('\t')
            if len(k) >= 8:
                recs.append((k[0], k[2], num(k[6]), clean(k[7])))
    for f in glob.glob(f'{map_}/*.STA'):
        acc = cur = None
        for ln in (l.rstrip('\n') for l in open(f, encoding='latin-1')):
            if ln.startswith(':25:'):
                acc = ln[4:].strip()
            elif ln.startswith(':60F:'):
                cur = []
            elif ln.startswith(':62F:'):
                for t in cur or []:
                    recs.append((acc, '20' + t['d'], t['b'], clean(' '.join(t['i']))))
                cur = None
            elif ln.startswith(':61:') and cur is not None:
                m = re.match(r':61:(\d{6})(\d{4})?([CD])([\d.,]+)N', ln)
                if m:
                    cur.append({'d': m.group(1),
                                'b': num(m.group(4)) * (1 if m.group(3) == 'C' else -1),
                                'i': []})
            elif cur and (ln.startswith(':86:') or not ln.startswith(':')):
                cur[-1]['i'].append(ln[4:] if ln.startswith(':86:') else ln)
    uniek = {}
    for a, d, b, i in recs:
        uniek[(a, d, round(b, 2), re.sub(r'[^a-z0-9]', '', i.lower())[:46])] = (a, d, b, i)
    return uniek.values()


def naam(oms):
    laag = oms.lower()
    # MT940 breekt regels af midden in een woord of IBAN; zoek ook zonder spaties
    plat = laag.replace(' ', '')
    for sleutel, label in NAAM:
        if sleutel in laag or sleutel.replace(' ', '') in plat:
            return label
    m = re.search(r'BEA,?\s*(?:Apple Pay|Betaalpas|APPLE PAY|BETAALPAS)\s+'
                  r'([A-Za-z0-9*.\' -]{3,22})', oms)
    return m.group(1).strip().title() if m else 'Overig'


def inkomsten(map_):
    """Per maand wat er van buiten binnenkwam op de betaalrekening.

    Overboekingen tussen eigen rekeningen tellen niet mee. De uitgaven per
    maand rekent de pagina zelf uit de dagdata, zodat de grafiek en de agenda
    nooit uit elkaar kunnen lopen.
    """
    mnd = collections.Counter()
    for acc, datum, bedrag, oms in lees(map_):
        if acc != BETAAL or bedrag <= 0:
            continue
        if any(e in oms.lower().replace(' ', '') for e in EIGEN):
            continue
        mnd[datum[:4] + '-' + datum[4:6]] += bedrag
    return {k: round(v, 2) for k, v in sorted(mnd.items())}


def bouw(map_):
    dagen = collections.defaultdict(list)
    for acc, datum, bedrag, oms in lees(map_):
        if acc != BETAAL or bedrag >= 0:
            continue
        if any(e in oms.lower().replace(' ', '') for e in EIGEN):
            continue  # overboeking naar een eigen potje, geen uitgave
        n = naam(oms)
        groep = ('vast' if n in VAST else 'bood' if n in BOOD
                 else 'een' if n in EENMALIG else 'rest')
        dagen[datum].append({'n': n, 'b': round(-bedrag, 2), 'c': groep})
    return {d: sorted(v, key=lambda x: -x['b']) for d, v in sorted(dagen.items())}


def lees_basis(pad):
    """Haalt de aDAG uit een eerder gevulde pagina."""
    tekst = pathlib.Path(pad).read_text()
    uit = {}
    for naam_ in ('aDAG', 'aIN'):
        m = re.search(r'const ' + naam_ + r'=(\{.*?\});', tekst, re.S)
        if not m:
            sys.exit(f'geen {naam_} gevonden in {pad}')
        uit[naam_] = json.loads(m.group(1))
    return uit


if __name__ == '__main__':
    arg = sys.argv[1:]
    basis = {}
    basis_in = {}
    if '--basis' in arg:
        i = arg.index('--basis')
        b = lees_basis(arg[i + 1])
        basis, basis_in = b['aDAG'], b['aIN']
        del arg[i:i + 2]
    if not arg:
        sys.exit(__doc__)
    hier = pathlib.Path(__file__).parent
    nieuw = bouw(arg[0])
    # Per dag wint de nieuwe export, want die is vollediger voor zijn bereik.
    data = dict(basis)
    data.update(nieuw)
    data = {d: data[d] for d in sorted(data)}
    # Inkomsten per maand groeien alleen als er meer data bij komt, dus het
    # hoogste getal is het meest complete. Zo kan een export die maar een deel
    # van een maand dekt een volledige maand niet verlagen.
    inko = dict(basis_in)
    for k, v in inkomsten(arg[0]).items():
        inko[k] = max(inko.get(k, 0), v)
    inko = {k: inko[k] for k in sorted(inko)}
    if basis:
        erbij = len(set(data) - set(basis))
        print(f'basis {len(basis)} dagen, export {len(nieuw)} dagen, '
              f'{erbij} nieuwe dagen erbij')
    pagina = (hier / 'geldplan.html').read_text()
    gevuld = re.sub(r'const aDAG=\{\}',
                    'const aDAG=' + json.dumps(data, ensure_ascii=False,
                                               separators=(',', ':')),
                    pagina, count=1)
    gevuld = re.sub(r'const aIN=\{\}',
                    'const aIN=' + json.dumps(inko, ensure_ascii=False,
                                              separators=(',', ':')),
                    gevuld, count=1)
    uit = pathlib.Path(arg[1] if len(arg) > 1 else '/tmp/geldplan-gevuld.html')
    uit.write_text(gevuld)
    posten = sum(len(v) for v in data.values())
    print(f'{uit}: {len(data)} dagen, {posten} posten')
