#!/usr/bin/env python3
"""Gera o HTML do playbook (um por idioma) em OUT/html/<lang>.html e o JSON de resumo do app.
Uso: python3 playbook/build.py <pasta_saida>   (depois: NODE_PATH=/opt/node-tools/node_modules node playbook/render.cjs <pasta_saida>)"""
import html, json, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from text_en import EN
from text_pt import PT
from text_de import DE
from text_es import ES
from text_pl import PL
import market

LANGS = {'en': EN, 'pt-BR': PT, 'de': DE, 'es': ES, 'pl': PL}
FILES = {'en': 'Alaio_Partner_Services_Playbook_EN.pdf', 'pt-BR': 'Alaio_Partner_Services_Playbook_PT-BR.pdf', 'de': 'Alaio_Partner_Services_Playbook_DE.pdf',
         'es': 'Alaio_Partner_Services_Playbook_ES.pdf', 'pl': 'Alaio_Partner_Services_Playbook_PL.pdf'}
SVC_COL = ['#5869EE', '#A677FC', '#EE5EA0', '#FF7073', '#FF9900', '#FFC800']  # cores das ferramentas do brandbook
E = html.escape
DAG = {'en': 'single source, lower confidence', 'pt-BR': 'fonte única, menor confiança', 'de': 'Einzelquelle, geringere Verlässlichkeit', 'es': 'fuente única, menor confianza', 'pl': 'jedno źródło, mniejsza pewność'}
# paleta do Vibe+ (páginas de IA): fundo quase preto, verde-limão e ciano
VB_BG, VB_LIME, VB_CYAN = '#07050f', '#C8F52A', '#35C6F4'


def read(p):
    return open(os.path.join(ROOT, p), encoding='utf-8').read()


def svg_inline(p, h):
    s = read(p)
    s = re.sub(r'width="\d+" height="\d+"', '', s, count=1)
    return re.sub(r'<svg ', f'<svg style="height:{h}px;width:auto" ', s, count=1)


LOGO_L = svg_inline('brand/logos/logo-horizontal-gradient-dark.svg', 34)
LOGO_D = svg_inline('brand/logos/logo-horizontal-gradient-white.svg', 30)

CSS = """
@font-face{font-family:'GSF';font-weight:500;src:url(../fonts/gsf-500.ttf)}
@font-face{font-family:'GSF';font-weight:600;src:url(../fonts/gsf-600.ttf)}
@font-face{font-family:'GSF';font-weight:700;src:url(../fonts/gsf-700.ttf)}
@font-face{font-family:'Inter';font-weight:100 900;src:url(../fonts/inter-latin-ext.woff2);unicode-range:U+0100-02BA,U+1E00-1EFF,U+20A0-20CF,U+2C60-2C7F}
@font-face{font-family:'Inter';font-weight:100 900;src:url(../fonts/inter-latin.woff2);unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215}
:root{--vi:#7438E3;--pu:#A677FC;--ho:#FFD972;--ink:#251E49;--lav:#F4EEFF;--van:#FFF2CD;--cl:#F4F4F4;--pk:#FF8AF3;--mut:#5d5780;--ln:#e4dcf6}
*{box-sizing:border-box;margin:0;padding:0}
@page{size:210mm 297mm;margin:0}
body{font-family:Inter,sans-serif;color:var(--ink);font-size:9.4px;line-height:1.45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#fff;padding:15mm 14mm 17mm}
.pg:last-child{page-break-after:auto}
.pg.dk{background:var(--ink);color:#fff}
.pg.vb{background:radial-gradient(900px 420px at 50% 112%,rgba(116,56,227,.55),transparent 70%),#07050f;color:#fff}
.fit{transform-origin:top left}
h1,h2,h3,.gs{font-family:GSF,Inter,sans-serif;font-weight:700;letter-spacing:-.01em}
.kick{font:600 8px GSF;letter-spacing:.16em;color:var(--vi);margin-bottom:6px}
.dk .kick{color:var(--ho)}
.vb .kick{color:var(--lime,#C8F52A)}
h2{font-size:25px;line-height:1.12;margin-bottom:8px}
h2 em{font-style:normal;color:var(--vi)}
.dk h2 em{color:var(--pu)}
.vb h2 em{color:#C8F52A}
.lead{font-size:10.4px;color:var(--mut);max-width:158mm;margin-bottom:12px}
.dk .lead,.vb .lead{color:#d9d2f5}
.foot{position:absolute;left:14mm;right:14mm;bottom:7mm;display:flex;justify-content:space-between;align-items:center;font-size:7.4px;color:var(--mut)}
.dk .foot,.vb .foot{color:#b9b0de}
.foot svg{height:15px!important}
.card{border-radius:14px;padding:11px 13px;background:var(--lav)}
.dk .card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13)}
.vb .card{background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.12)}
.row{display:flex;gap:10px}.col{flex:1;min-width:0}
.b{font-weight:600}
/* listas com marcador de check */
ul.l{list-style:none}ul.l li{position:relative;padding-left:16px;margin:4px 0}
ul.l li:before{content:'';position:absolute;left:0;top:.18em;width:10px;height:10px;border-radius:50%;background:var(--vi)}
ul.l li:after{content:'';position:absolute;left:3.4px;top:.42em;width:2.4px;height:4.4px;border:solid #fff;border-width:0 1.4px 1.4px 0;transform:rotate(45deg)}
.dk ul.l li:before{background:var(--ho)}.dk ul.l li:after{border-color:var(--ink)}
.vb ul.l li:before{background:#35C6F4}.vb ul.l li:after{border-color:#07050f}
.pill{display:inline-block;font:600 6.8px GSF;letter-spacing:.1em;padding:3px 8px;border-radius:99px;background:var(--ho);color:var(--ink)}
.vb .pill{background:#C8F52A;color:#07050f}
.blob{position:absolute;border-radius:50%;filter:blur(40px);opacity:.55;pointer-events:none}
.num{font:700 22px GSF;color:var(--vi)}
.dk .num{color:var(--ho)}
.badge{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;font:700 10px GSF;color:#fff;flex:none}
.lbl{display:inline-block;font:700 6.6px GSF;letter-spacing:.1em;padding:2px 7px;border-radius:99px;margin-right:5px;vertical-align:1px}
.sep{height:1px;background:var(--ln);margin:7px 0}
/* cartões "modelo de preço" / "pacote" */
.mc{border-radius:14px;background:#fff;border:1px solid var(--ln);box-shadow:0 2px 0 var(--ln);padding:11px 13px;position:relative;overflow:hidden}
.mc:before{content:'';position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--c)}
.mc h3{font-size:12.5px;margin:0 0 3px;display:flex;gap:8px;align-items:center}
.mc .r{display:flex;gap:6px;align-items:flex-start;margin-top:5px}
.mc .r .lbl{flex:none;margin-top:1px}
/* linhas de mercado */
.mh,.mr{display:grid;gap:8px;align-items:center}
.mh{font:600 6.8px GSF;letter-spacing:.1em;color:var(--mut);padding:0 12px 4px}
.mh span:not(:first-child),.mr .v{text-align:center}
.mr{padding:6px 12px;border-radius:12px;background:#fff;border:1px solid var(--ln);margin-bottom:5px;position:relative;overflow:hidden}
.mr:before{content:'';position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--c)}
.mr .n{font-weight:600;font-size:9.4px;line-height:1.3}
.mr .s{font-size:7px;color:var(--mut);margin-top:1px}
.mr .v{font:700 9.6px GSF;white-space:nowrap;border-radius:9px;padding:5px 4px;background:var(--lav)}
.mr .v small{display:block;font:500 7.2px Inter;color:var(--mut);white-space:normal;margin-top:1px}
.mr .v.loc{background:var(--van)}
.mr .v.na{background:transparent;color:#b3acd0;font-weight:500}
.dag{color:#b46500}
/* benchmark de IA (tema Vibe+) */
.bh,.br{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:8px;align-items:center}
.bh{font:600 6.8px GSF;letter-spacing:.1em;color:#C8F52A;padding:0 12px 5px}
.bh span:not(:first-child){text-align:center}
.br{padding:7px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);margin-bottom:5px}
.br .n{font-weight:600;font-size:9.2px;line-height:1.3}
.br .v{font:700 9.6px GSF;text-align:center;border-radius:9px;padding:5px 4px;background:rgba(200,245,42,.12);color:#C8F52A}
.br .v small{display:block;font:500 7px Inter;color:#b9b0de;margin-top:1px}
.br .v.na{background:transparent;color:#6e6890}
.step{display:flex;gap:8px;align-items:center}
"""


def foot(L, n, dark=False):
    return f'<div class="foot"><div>{LOGO_D if dark else LOGO_L}</div><div>{E(L["meta"]["doc"])}</div><div>{E(L["meta"]["page"])} {n:02d}</div></div>'


def page(inner, L, n, dark=False, cls=''):
    return f'<section class="pg {"dk" if dark else ""} {cls}"><div class="fit">{inner}</div>{foot(L, n, dark or "vb" in cls)}</section>'


def head(kick, title, intro=None):
    t = '<br>'.join(title[:-1] + [f'<em>{E(title[-1])}</em>']) if isinstance(title, list) else f'<em>{E(title)}</em>'
    return f'<div class="kick">{E(kick)}</div><h2>{t}</h2>' + (f'<p class="lead">{E(intro)}</p>' if intro else '')


def lst(items):
    return '<ul class="l">' + ''.join(f'<li>{E(i)}</li>' for i in items) + '</ul>'


def bl(pairs):
    """[(negrito, resto)] -> lista"""
    return '<ul class="l">' + ''.join(f'<li><span class="b">{E(a)}</span> {E(b)}</li>' for a, b in pairs) + '</ul>'


def globe(size, uid='g'):
    """globo da marca (violeta, rosa, amarelo) com meridianos e paralelos; logo branco ao centro."""
    mer = ''.join(f'<ellipse cx="100" cy="100" rx="{rx}" ry="96"/>' for rx in (88, 62, 34))
    par = ''
    for y in (34, 56, 78, 100, 122, 144, 166):
        dx = math.sqrt(96 * 96 - (y - 100) ** 2)
        ry = round(abs(y - 100) * .09, 1) + 1
        par += f'<path d="M{round(100 - dx)} {y} Q100 {y + (0 if y == 100 else (-1 if y < 100 else 1) * ry * 7)} {round(100 + dx)} {y}"/>'
    return (f'<div style="position:relative;width:{size}px;height:{size}px;filter:drop-shadow(0 24px 40px rgba(0,0,0,.35))"><svg viewBox="0 0 200 200" width="{size}" height="{size}"><defs><clipPath id="{uid}c"><circle cx="100" cy="100" r="96"/></clipPath>'
            f'<filter id="{uid}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="15"/></filter>'
            f'<radialGradient id="{uid}s" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#251E49" stop-opacity=".18"/></radialGradient></defs>'
            f'<g clip-path="url(#{uid}c)"><rect width="200" height="200" fill="#A677FC"/><g filter="url(#{uid}b)"><circle cx="150" cy="52" r="52" fill="#7438E3" opacity=".75"/><circle cx="62" cy="84" r="58" fill="#FF8AF3"/><circle cx="52" cy="150" r="52" fill="#FFD972"/><circle cx="140" cy="158" r="46" fill="#FFFFFF" opacity=".55"/></g>'
            f'<rect width="200" height="200" fill="url(#{uid}s)"/><g fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".7">{par}{mer}<line x1="100" x2="100" y1="4" y2="196"/></g></g><circle cx="100" cy="100" r="96" fill="none" stroke="#fff" stroke-opacity=".7"/></svg>'
            f'<div style="position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center">{LOGO_D.replace("height:30px", f"height:{round(size*.15)}px")}</div></div>')


def p_cover(L, lang):
    c = L['cover']
    kick = re.sub(r'\s*·\s*\{cur\}', '', c['kicker'])
    return f'''<section class="pg dk" style="padding:0;background:linear-gradient(150deg,#251E49 30%,#4a2a9c 100%)">
<div class="blob" style="width:380px;height:380px;background:#7438E3;right:-90px;top:-70px"></div>
<div class="blob" style="width:260px;height:260px;background:#FF8AF3;left:-80px;bottom:140px;opacity:.35"></div>
<div style="position:absolute;left:16mm;top:16mm">{LOGO_D.replace("height:30px","height:38px")}</div>
<div style="position:absolute;left:16mm;top:62mm;right:16mm;zoom:1.45">
<div class="kick" style="color:#FFD972;font-size:9.5px">{E(kick)}</div>
<h1 style="font-size:40px;line-height:1.08;margin:8px 0 14px">{E(c['title'][0])}<br><span style="color:#A677FC">{E(c['title'][1])}</span></h1>
<p style="font-size:12.5px;color:#d9d2f5;max-width:120mm">{E(c['sub'])}</p></div>
<div style="position:absolute;right:12mm;bottom:20mm">{globe(400, 'cv')}</div>
<div style="position:absolute;left:16mm;bottom:16mm;font:600 8px GSF;letter-spacing:.14em;color:#b9b0de">{E(L['meta']['doc'].upper())} · {E(L['meta']['langname'].upper())}</div></section>'''


def p_toc(L, n):
    t = L['toc']
    items = ''.join(f'<div class="card" style="display:flex;gap:11px;align-items:center;margin-bottom:6px"><div class="num" style="min-width:34px">{i+1:02d}</div><div><div class="gs" style="font-size:12px">{E(a)}</div><div style="color:var(--mut)">{E(b)}</div></div></div>' for i, (a, b) in enumerate(t['items']))
    note = f'<div class="card" style="background:var(--van);margin-top:10px"><span class="b">{E(t["note"][0])}</span> {E(t["note"][1])}</div>'
    return page(head(t['kicker'], t['title']) + items + note, L, n)


def p_why(L, n):
    w = L['why']
    stats = '<div class="row" style="margin:8px 0 12px">' + ''.join(f'<div class="card col"><div class="num" style="white-space:nowrap">{E(a)}</div><div style="margin:3px 0 5px">{E(b)}</div><div style="font-size:7.4px;color:var(--mut)">{E(c)}</div></div>' for a, b, c in w['stats']) + '</div>'
    ch = f'<div class="card col"><h3 style="font-size:13px;margin-bottom:5px">{E(w["changes"][0])}</h3>{bl(w["changes"][1])}</div>'
    fam = '<div class="card col" style="background:var(--ink);color:#fff"><h3 style="font-size:13px;margin-bottom:6px">' + E(w['families'][0]) + '</h3>' + ''.join(
        f'<div style="display:flex;gap:8px;align-items:center;margin:5px 0"><span style="width:9px;height:9px;border-radius:50%;background:{SVC_COL[i]}"></span><span><span class="b">{E(a)}</span> {E(b)}</span></div>' for i, (a, b) in enumerate(w['families'][1])) + '</div>'
    return page(head(w['kicker'], w['title'], w['intro']) + stats + f'<div class="row">{ch}{fam}</div>' + f'<p class="lead" style="margin-top:12px">{E(w["note"])}</p>', L, n)


def p_cat(L, n, part):
    c = L['cat']; lb = c['labels']; svcs = c['svc'][part * 3:(part + 1) * 3]
    out = head(c['kicker'], c['title']) if part == 0 else f'<div class="kick">{E(c["kicker"])}</div>'
    for k, s in enumerate(svcs):
        i = part * 3 + k; col = SVC_COL[i]
        if 'deliver' in s:
            body = (f'<div class="row" style="margin-top:7px"><div class="col"><span class="lbl" style="background:{col};color:#fff">{E(lb["deliver"])}</span>{lst(s["deliver"])}</div>'
                    f'<div class="col" style="background:var(--lav);border-radius:10px;padding:7px 10px"><span class="lbl" style="background:var(--ink);color:#fff">{E(lb["outputs"])}</span>{lst(s["outputs"])}</div></div>')
            meta = (f'<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><span class="pill" style="background:{col};color:#fff">{E(lb["sold"])}: {E(s["sold"])}</span>'
                    f'<span class="pill">{E(lb["effort"])}: {E(s["effort"])}</span></div>')
        else:
            body = '<div style="margin-top:7px">' + ''.join(f'<span class="pill" style="margin-right:5px">{E(t)}</span>' for t in s['tags']) + '</div>'
            meta = ''
        out += (f'<div class="mc" style="--c:{col};margin-bottom:9px"><h3 style="font-size:14px"><span class="badge" style="background:{col}">{i+1}</span>{E(s["t"])}</h3>'
                f'<p style="color:var(--mut)">{E(s["d"])}</p>{body}{meta}</div>')
    return page(out, L, n)


def vbhead(kick, title, intro=None):
    return f'<div style="margin-bottom:10px;display:flex;align-items:center;gap:7px">{LOGO_D.replace("height:30px", "height:20px")}<span class="gs" style="font-size:15px;color:#C8F52A">Vibecode</span></div>' + head(kick, title, intro)


def p_ai1(L, n):
    a = L['ai1']; prices = a['prices']
    for i, p in enumerate(market.PRICES):
        prices = prices.replace('{p%d}' % (i + 1), p)
    un = f'<div class="card col"><h3 style="font-size:12.5px;margin-bottom:5px">{E(a["unlock"][0])}</h3>{bl(a["unlock"][1])}</div>'
    gr = f'<div class="card col"><h3 style="font-size:12.5px;margin-bottom:5px">{E(a["grows"][0])}</h3>{bl(a["grows"][1])}<p style="margin-top:8px;font-size:8px;color:#b9b0de">{E(prices)}</p></div>'
    pay = f'<h3 style="font-size:12.5px;margin:12px 0 6px">{E(a["pay"][0])}</h3><div class="row">' + ''.join(f'<div class="card col"><span class="pill">{E(t)}</span><p style="margin-top:6px;color:#d9d2f5">{E(d)}</p></div>' for t, d in a['pay'][1]) + '</div>'
    warn = f'<div class="card" style="margin-top:12px;border-color:rgba(200,245,42,.4)"><span class="b" style="color:#C8F52A">{E(a["warn"][0])}</span> {E(a["warn"][1])}</div>'
    return page(vbhead(a['kicker'], a['title'], a['intro']) + f'<div class="row">{un}{gr}</div>' + pay + warn, L, n, False, 'vb')


def p_ai2(L, n, lang):
    a = L['ai2']
    cards = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + ''.join(
        f'<div class="card"><div class="gs" style="font-size:11.5px;margin-bottom:3px"><span style="color:#C8F52A">{i+1:02d}</span> · {E(t)}</div><p style="color:#d9d2f5">{E(d)}</p><div style="margin-top:5px;font:600 6.6px GSF;letter-spacing:.08em;color:#35C6F4">{E(tg)}</div></div>'
        for i, (t, d, tg) in enumerate(a['offers'])) + '</div>'
    tb = a['table']

    def cell(v):
        v = market.loc(v, lang)
        if v.strip() in ('—', '-'):
            return '<div class="v na">—</div>'
        m = re.match(r'^(.*?)\s*\((.+)\)$', v)
        return f'<div class="v">{E(m.group(1))}<small>{E(m.group(2))}</small></div>' if m else f'<div class="v">{E(v)}</div>'
    rows = ''.join(f'<div class="br"><div class="n">{E(r[0])}</div>{cell(r[1])}{cell(r[2])}</div>' for r in a['rows'])
    tab = f'<div class="kick" style="margin-top:12px">{E(tb["head"])}</div><div class="bh"><span></span><span>{E(tb["us"])}</span><span>{E(tb["eu"])}</span></div>{rows}<p style="margin-top:6px;font-size:8px;color:#b9b0de">{E(a["note"])}</p>'
    return page(f'<div style="margin-bottom:8px">{LOGO_D.replace("height:30px","height:18px")}</div><h2 style="font-size:20px"><em>{E(a["title"])}</em></h2>' + cards + tab, L, n, False, 'vb')


def p_pricing(L, n):
    p = L['pricing']; lb = p['labels']
    cards = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">' + ''.join(
        f'<div class="mc" style="--c:{SVC_COL[i]}"><h3><span class="badge" style="background:{SVC_COL[i]}">{i+1}</span>{E(t)}</h3><p>{E(d)}</p><div class="sep"></div>'
        f'<div class="r"><span class="lbl" style="background:var(--lav);color:var(--vi)">{E(lb["best"].rstrip(":"))}</span><span class="b">{E(b)}</span></div>'
        f'<div class="r"><span class="lbl" style="background:var(--ho);color:var(--ink)">{E(lb["tip"].rstrip(":"))}</span><span>{E(tip)}</span></div></div>'
        for i, (t, d, b, tip) in enumerate(p['models'])) + '</div>'
    pay = f'<div class="card" style="background:var(--van);margin-top:10px"><span class="b">{E(p["pay"][0])}</span> {E(p["pay"][1])}</div>'
    return page(head(p['kicker'], p['title'], p['intro']) + cards + pay, L, n)


M_COL = ['#5869EE', '#5869EE', '#EE5EA0', '#EE5EA0', '#EE5EA0', '#EE5EA0', '#FFC800', '#FFC800', '#FF9900', '#FF9900']


def val(v, loc=False):
    """valor de mercado: quebra 'a · b' em duas linhas e destaca † ."""
    if v is None or v in ('', market.NA.get('x')):
        return '<div class="v na">—</div>'
    parts = [x.strip() for x in v.split(' · ')]
    cls = 'v' + (' loc' if loc else '')
    if v in market.NA.values():
        return f'<div class="v na">{E(v)}</div>'
    first = E(re.sub(r'\s*\(.*?\)', '', parts[0]).replace(' †', ''))
    sub = ''.join(f'<small>{E(x)}</small>' for x in ([re.search(r"\((.*?)\)", parts[0]).group(1)] if re.search(r"\((.*?)\)", parts[0]) else []) + parts[1:])
    dag = ' <span class="dag">†</span>' if '†' in v else ''
    return f'<div class="{cls}">{first}{dag}{sub}</div>'


def p_market(L, n, lang):
    m = L['market']; c = m['cols']
    rows, lh, lsrc = market.table(lang)
    cols = '1.55fr 1fr 1fr' + (' 1fr' if lh else '')
    hd = f'<div class="mh" style="grid-template-columns:{cols}"><span>{E(c["service"])} · {E(c["based"])}</span><span>{E(c["us"])}</span><span>{E(c["eu"])}</span>' + (f'<span>{E(lh)}</span>' if lh else '') + '</div>'
    body = ''
    for i, (name, (us, eu, lc, based)) in enumerate(zip(m['rows'], rows)):
        body += (f'<div class="mr" style="--c:{M_COL[i]};grid-template-columns:{cols}"><div><div class="n">{E(name)}</div><div class="s">{E(based)}</div></div>{val(us)}{val(eu)}'
                 + (val(lc, True) if lh else '') + '</div>')
    local = (f'<p style="margin-top:6px;font-size:8px;color:var(--mut)">{E(m["local_note"])}' + (f' · {E(lsrc)}' if lsrc else '') + f' · † = {DAG[lang]}</p>') if lh else ''
    warn = f'<div class="card" style="background:var(--van);margin:10px 0"><span class="b">{E(m["warn"][0])}</span> {E(m["warn"][1])}</div>'
    return page(head(m['kicker'], m['title'], m['intro']) + hd + body + local + warn + f'<p style="font-size:8px;color:var(--mut)">{E(m["foot"])}</p>', L, n)


def p_find(L, n):
    f = L['find']; fm = f['formula']
    ops = ['÷', '=', '→']
    boxes = ''
    for i, t in enumerate(fm[1]):
        hl = i == 2
        boxes += f'<div class="card" style="text-align:center;flex:1;background:{"var(--vi)" if hl else "var(--lav)"};color:{"#fff" if hl else "var(--ink)"};font:600 8px GSF;letter-spacing:.08em;display:flex;align-items:center;justify-content:center;min-height:42px">{E(t)}</div>'
        if i < 3:
            boxes += f'<div class="num" style="align-self:center">{ops[i]}</div>'
    prompts = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + ''.join(
        f'<div class="card" style="background:var(--ink);color:#fff"><div class="gs" style="font-size:10.5px;color:var(--ho);margin-bottom:3px">{i+1}. {E(t)}</div><p style="font-size:8.2px;color:#d9d2f5">{E(p)}</p></div>' for i, (t, p) in enumerate(f['prompts'])) + '</div>'
    return page(head(f['kicker'], f['title'], f['intro']) + f'<h3 style="font-size:13px;margin-bottom:6px">{E(fm[0])}</h3><div class="row" style="margin-bottom:8px">{boxes}</div>{bl(fm[2])}<div class="kick" style="margin-top:14px">{E(f["sugg"])}</div>{prompts}<p style="margin-top:9px;font-size:8px;color:var(--mut)">{E(f["foot"])}</p>', L, n)


def p_pack(L, n):
    k = L['pack']; cl = ['#5869EE', '#A677FC', '#EE5EA0']
    cols = '<div class="row">' + ''.join(
        f'<div class="mc col" style="--c:{cl[i]};padding-left:17px"><span class="pill" style="background:{cl[i]};color:#fff">{E(u)}</span><h3 style="font-size:17px;margin:6px 0 2px">{E(t)}</h3><p style="color:var(--mut);margin-bottom:6px">{E(d)}</p><div class="sep"></div>{lst(items)}</div>'
        for i, (u, t, d, items) in enumerate(k['tiers'])) + '</div>'
    ad = f'<div class="card" style="margin-top:10px"><h3 style="font-size:12.5px;margin-bottom:4px">{E(k["addons"][0])}</h3>{bl(k["addons"][1])}</div>'
    st = f'<div class="card" style="background:var(--van);margin-top:10px"><span class="b">{E(k["set"][0])}</span> {E(k["set"][1])}</div>'
    return page(head(k['kicker'], k['title'], k['intro']) + cols + ad + st, L, n)


def p_tips(L, n):
    t = L['tips']

    def box(d, col):
        return f'<div class="mc col" style="--c:{col};padding-left:17px"><div class="kick" style="color:{col}">{E(d[0])}</div><h3 style="font-size:12.5px;margin-bottom:5px">{E(d[1])}</h3>{lst(d[2])}</div>'
    stats = '<div class="row" style="margin-top:10px">' + ''.join(f'<div class="card col" style="background:var(--ink);color:#fff"><div class="num" style="color:var(--ho)">{E(a)}</div><div>{E(b)}</div></div>' for a, b in t['stats']) + '</div>'
    return page(head(t['kicker'], t['title']) + f'<div class="row">{box(t["diag"], "#5869EE")}{box(t["prop"], "#EE5EA0")}</div><div class="row" style="margin-top:10px">{box(t["grow"], "#FF9900")}</div>' + stats, L, n)


def p_close(L, n):
    c = L['close']
    return f'''<section class="pg dk" style="padding:0;background:linear-gradient(160deg,#4a2a9c,#251E49 70%)">
<div class="blob" style="width:340px;height:340px;background:#FF8AF3;right:-100px;bottom:-60px;opacity:.4"></div>
<div style="position:absolute;left:16mm;right:16mm;top:90mm;zoom:1.4"><div style="margin-bottom:18px">{LOGO_D.replace("height:30px","height:36px")}</div>
<h1 style="font-size:34px;line-height:1.1;margin-bottom:10px">{E(c['title'])}</h1><p style="font-size:12.5px;color:#d9d2f5;max-width:120mm;margin-bottom:18px">{E(c['sub'])}</p>
<p class="gs" style="font-size:15px;color:#FFD972">{E(c['mail'])}</p><p class="gs" style="font-size:15px;color:#fff">{E(c['site'])}</p>
<p style="margin-top:26px;font:600 12px GSF;color:#A677FC">{E(c['luck'])}</p></div>{foot(L, n, True)}</section>'''


def build_html(lang):
    L = LANGS[lang]
    pages = [p_cover(L, lang), p_toc(L, 2), p_why(L, 3), p_cat(L, 4, 0), p_cat(L, 5, 1), p_ai1(L, 6), p_ai2(L, 7, lang), p_pricing(L, 8),
             p_market(L, 9, lang), p_find(L, 10), p_pack(L, 11), p_tips(L, 12), p_close(L, 13)]
    js = """<script>
// cada página cresce (zoom) até preencher o A4 sem estourar
document.fonts.ready.then(()=>{document.querySelectorAll('.pg').forEach(pg=>{const f=pg.querySelector('.fit');if(!f)return;
const max=pg.clientHeight-pg.querySelector('.foot').offsetHeight-92;
let z=1.7;f.style.zoom=z;while(z>0.6&&f.getBoundingClientRect().height>max){z-=0.02;f.style.zoom=z}});document.body.dataset.ready='1'})</script>"""
    return f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><title>{E(L["meta"]["doc"])}</title><style>{CSS}</style><body>{"".join(pages)}{js}</body></html>'


def summary_json(lang):
    """dados do bloco-resumo no app (sem os textos longos do PDF)."""
    L = LANGS[lang]
    rows, lh, lsrc = market.table(lang)
    prices = L['ai1']['prices']
    for i, p in enumerate(market.PRICES):
        prices = prices.replace('{p%d}' % (i + 1), p)
    return {'ui': L['ui'], 'file': FILES[lang],
            'svc': [{'t': s['t'], 'd': s['d'], 'sold': s.get('sold'), 'effort': s.get('effort'), 'tags': s.get('tags'), 'deliver': s.get('deliver')} for s in L['cat']['svc']],
            'ai': {'title': L['ai1']['title'], 'intro': L['ai1']['intro'], 'unlock': L['ai1']['unlock'], 'grows': L['ai1']['grows'], 'offers': [[a, b, c] for a, b, c in L['ai2']['offers']],
                   'prices': prices, 'warn': L['ai1']['warn'], 'pay': L['ai1']['pay'], 'bench': {'head': L['ai2']['table'], 'rows': [[r[0], market.loc(r[1], lang), market.loc(r[2], lang)] for r in L['ai2']['rows']]}},
            'pricing': {'intro': L['pricing']['intro'], 'labels': L['pricing']['labels'], 'models': [[a, b, c, d] for a, b, c, d in L['pricing']['models']], 'pay': L['pricing']['pay']},
            'market': {'cols': L['market']['cols'], 'rows': [{'s': n, 'us': r[0], 'eu': r[1], 'loc': r[2], 'src': r[3]} for n, r in zip(L['market']['rows'], rows)], 'local': lh,
                       'warn': L['market']['warn'], 'note': L['market']['local_note'], 'dag': DAG[lang]},
            'pack': {'intro': L['pack']['intro'], 'tiers': [[u, t, d, i] for u, t, d, i in L['pack']['tiers']], 'set': L['pack']['set'], 'addons': L['pack']['addons']},
            'tips': {'grow': L['tips']['grow'], 'stats': L['tips']['stats']}}


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(os.path.join(out, 'html'), exist_ok=True)
    if not os.path.exists(os.path.join(out, 'fonts')):
        os.symlink(os.path.join(HERE, 'fonts'), os.path.join(out, 'fonts'))
    for lang in LANGS:
        open(os.path.join(out, 'html', f'{lang}.html'), 'w', encoding='utf-8').write(build_html(lang))
        d = os.path.join(ROOT, 'content', lang)
        os.makedirs(d, exist_ok=True)
        json.dump(summary_json(lang), open(os.path.join(d, 'playbook.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('ok', list(LANGS))
