#!/usr/bin/env python3
"""Gera o HTML do playbook (um por idioma) em OUT/html/<lang>.html e o JSON de resumo do app.
Uso: python3 playbook/build.py <pasta_saida>   (depois: node playbook/render.js <pasta_saida>)"""
import html, json, os, re, sys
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
CURRENCY = {'en': 'USD', 'pt-BR': 'USD', 'de': 'EUR · USD', 'es': 'USD · EUR', 'pl': 'PLN · EUR · USD'}
FILES = {'en': 'Alaio_Partner_Services_Playbook_EN.pdf', 'pt-BR': 'Alaio_Partner_Services_Playbook_PT-BR.pdf', 'de': 'Alaio_Partner_Services_Playbook_DE.pdf',
         'es': 'Alaio_Partner_Services_Playbook_ES.pdf', 'pl': 'Alaio_Partner_Services_Playbook_PL.pdf'}
SVC_COL = ['#5869EE', '#A677FC', '#EE5EA0', '#FF7073', '#FF9900', '#FFC800']  # cores das ferramentas do brandbook
E = html.escape
DAG = {'en': 'single source, lower confidence', 'pt-BR': 'fonte única, menor confiança', 'de': 'Einzelquelle, geringere Verlässlichkeit', 'es': 'fuente única, menor confianza', 'pl': 'jedno źródło, mniejsza pewność'}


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
:root{--vi:#7438E3;--pu:#A677FC;--ho:#FFD972;--ink:#251E49;--lav:#F4EEFF;--van:#FFF2CD;--cl:#F4F4F4;--pk:#FF8AF3;--mut:#5d5780}
*{box-sizing:border-box;margin:0;padding:0}
@page{size:210mm 297mm;margin:0}
body{font-family:Inter,sans-serif;color:var(--ink);font-size:9.4px;line-height:1.45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#fff;padding:15mm 14mm 17mm}
.pg:last-child{page-break-after:auto}
.pg.dk{background:var(--ink);color:#fff}
.fit{transform-origin:top left}
h1,h2,h3,.gs{font-family:GSF,Inter,sans-serif;font-weight:700;letter-spacing:-.01em}
.kick{font:600 8px GSF;letter-spacing:.16em;color:var(--vi);margin-bottom:6px}
.dk .kick{color:var(--ho)}
h2{font-size:25px;line-height:1.12;margin-bottom:8px}
h2 em{font-style:normal;color:var(--vi)}
.dk h2 em{color:var(--pu)}
.lead{font-size:10.4px;color:var(--mut);max-width:158mm;margin-bottom:12px}
.dk .lead{color:#d9d2f5}
.foot{position:absolute;left:14mm;right:14mm;bottom:7mm;display:flex;justify-content:space-between;align-items:center;font-size:7.4px;color:var(--mut)}
.dk .foot{color:#b9b0de}
.foot svg{height:15px!important}
.card{border-radius:14px;padding:11px 13px;background:var(--lav)}
.dk .card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13)}
.row{display:flex;gap:10px}.col{flex:1;min-width:0}
.b{font-weight:600}
ul.l{list-style:none}ul.l li{position:relative;padding-left:13px;margin:3px 0}
ul.l li:before{content:'';position:absolute;left:0;top:.5em;width:6px;height:6px;border-radius:50%;background:var(--vi)}
.dk ul.l li:before{background:var(--ho)}
.pill{display:inline-block;font:600 6.8px GSF;letter-spacing:.1em;padding:3px 8px;border-radius:99px;background:var(--ho);color:var(--ink)}
.blob{position:absolute;border-radius:50%;filter:blur(40px);opacity:.55;pointer-events:none}
table{border-collapse:collapse;width:100%}
th{font:600 7px GSF;letter-spacing:.1em;text-align:left;padding:6px 7px;background:var(--ink);color:#fff}
td{padding:6px 7px;border-bottom:1px solid #e6dff7;vertical-align:top}
tr:nth-child(even) td{background:#faf7ff}
.num{font:700 22px GSF;color:var(--vi)}
.dag{color:#b46500;font-weight:700}
"""


def foot(L, n, dark=False):
    return f'<div class="foot"><div>{LOGO_D if dark else LOGO_L}</div><div>{E(L["meta"]["doc"])}</div><div>{E(L["meta"]["page"])} {n:02d}</div></div>'


def page(inner, L, n, dark=False, cls=''):
    return f'<section class="pg {"dk" if dark else ""} {cls}"><div class="fit">{inner}</div>{foot(L, n, dark)}</section>'


def head(kick, title, intro=None):
    t = '<br>'.join(title[:-1] + [f'<em>{E(title[-1])}</em>']) if isinstance(title, list) else f'<em>{E(title)}</em>'
    return f'<div class="kick">{E(kick)}</div><h2>{t}</h2>' + (f'<p class="lead">{E(intro)}</p>' if intro else '')


def lst(items, bold=False):
    return '<ul class="l">' + ''.join(f'<li>{E(i)}</li>' for i in items) + '</ul>'


def bl(pairs):
    """[(negrito, resto)] -> lista"""
    return '<ul class="l">' + ''.join(f'<li><span class="b">{E(a)}</span> {E(b)}</li>' for a, b in pairs) + '</ul>'


def ring(L, size=300):
    import math
    cx = cy = size / 2
    r = size * .36
    out = f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A677FC"/><stop offset="1" stop-color="#FF8AF3"/></linearGradient></defs>'
    out += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="url(#rg)" stroke-width="2" stroke-dasharray="2 7" opacity=".8"/>'
    out += f'<circle cx="{cx}" cy="{cy}" r="{r*.42}" fill="#7438E3"/><text x="{cx}" y="{cy+5}" text-anchor="middle" font-family="GSF" font-weight="700" font-size="17" fill="#fff">Alaio</text>'
    for i, name in enumerate(L['ring']):
        a = -math.pi / 2 + i * 2 * math.pi / 6
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{size*.075}" fill="{SVC_COL[i]}"/>'
        ty = y - size * .105 if math.sin(a) < -.1 else y + size * .125
        out += f'<text x="{x:.1f}" y="{ty:.1f}" text-anchor="middle" font-family="GSF" font-weight="600" font-size="12.5" fill="#fff">{E(name)}</text>'
    return out + '</svg>'


def p_cover(L, lang):
    c = L['cover']
    return f'''<section class="pg dk" style="padding:0;background:linear-gradient(150deg,#251E49 30%,#4a2a9c 100%)">
<div class="blob" style="width:380px;height:380px;background:#7438E3;right:-90px;top:-70px"></div>
<div class="blob" style="width:260px;height:260px;background:#FF8AF3;left:-80px;bottom:140px;opacity:.35"></div>
<div style="position:absolute;left:16mm;top:16mm">{LOGO_D.replace("height:30px","height:38px")}</div>
<div style="position:absolute;left:16mm;top:62mm;right:16mm;zoom:1.45">
<div class="kick" style="color:#FFD972;font-size:9.5px">{E(c['kicker'].replace('{cur}', CURRENCY[lang]))}</div>
<h1 style="font-size:40px;line-height:1.08;margin:8px 0 14px">{E(c['title'][0])}<br><span style="color:#A677FC">{E(c['title'][1])}</span></h1>
<p style="font-size:12.5px;color:#d9d2f5;max-width:120mm">{E(c['sub'])}</p></div>
<div style="position:absolute;right:6mm;bottom:14mm">{ring(L, 380)}</div>
<div style="position:absolute;left:16mm;bottom:16mm;font:600 8px GSF;letter-spacing:.14em;color:#b9b0de">{E(L['meta']['doc'].upper())} · {E(L['meta']['langname'].upper())}</div></section>'''


def p_toc(L, n):
    t = L['toc']
    items = ''.join(f'<div class="card" style="display:flex;gap:11px;align-items:center;margin-bottom:6px"><div class="num" style="min-width:34px">{i+1:02d}</div><div><div class="gs" style="font-size:12px">{E(a)}</div><div style="color:var(--mut)">{E(b)}</div></div></div>' for i, (a, b) in enumerate(t['items']))
    note = f'<div class="card" style="background:var(--van);margin-top:10px"><span class="b">{E(t["note"][0])}</span> {E(t["note"][1])}</div>'
    return page(head(t['kicker'], t['title']) + items + note, L, n)


def p_why(L, n):
    w = L['why']
    stats = '<div class="row" style="margin:8px 0 12px">' + ''.join(f'<div class="card col"><div class="num">{E(a)}</div><div style="margin:3px 0 5px">{E(b)}</div><div style="font-size:7.4px;color:var(--mut)">{E(c)}</div></div>' for a, b, c in w['stats']) + '</div>'
    ch = f'<div class="card col"><h3 style="font-size:13px;margin-bottom:5px">{E(w["changes"][0])}</h3>{bl(w["changes"][1])}</div>'
    fam = '<div class="card col" style="background:var(--ink);color:#fff"><h3 style="font-size:13px;margin-bottom:6px">' + E(w['families'][0]) + '</h3>' + ''.join(
        f'<div style="display:flex;gap:8px;align-items:center;margin:5px 0"><span style="width:9px;height:9px;border-radius:50%;background:{SVC_COL[i]}"></span><span><span class="b">{E(a)}</span> {E(b)}</span></div>' for i, (a, b) in enumerate(w['families'][1])) + '</div>'
    return page(head(w['kicker'], w['title'], w['intro']) + stats + f'<div class="row">{ch}{fam}</div>' + f'<p class="lead" style="margin-top:12px">{E(w["note"])}</p>', L, n)


def p_cat(L, n, part):
    c = L['cat']; lb = c['labels']; svcs = c['svc'][part * 3:(part + 1) * 3]
    out = head(c['kicker'], c['title']) if part == 0 else f'<div class="kick">{E(c["kicker"])}</div>'
    for k, s in enumerate(svcs):
        i = part * 3 + k
        if 'deliver' in s:
            body = f'<div class="row"><div class="col"><div class="kick" style="color:{SVC_COL[i]}">{E(lb["deliver"])}</div>{lst(s["deliver"])}</div><div class="col"><div class="kick" style="color:{SVC_COL[i]}">{E(lb["outputs"])}</div>{lst(s["outputs"])}</div></div>'
            meta = f'<div style="margin-top:6px"><span class="pill" style="background:{SVC_COL[i]};color:#fff">{E(lb["sold"])}: {E(s["sold"])}</span> <span class="pill" style="background:var(--ho)">{E(lb["effort"])}: {E(s["effort"])}</span></div>'
        else:
            body = ''.join(f'<span class="pill" style="margin-right:5px">{E(t)}</span>' for t in s['tags'])
            meta = ''
        out += f'<div class="card" style="margin-bottom:9px;border-left:6px solid {SVC_COL[i]}"><h3 style="font-size:14px;margin-bottom:3px">{i+1:02d} · {E(s["t"])}</h3><p style="color:var(--mut);margin-bottom:6px">{E(s["d"])}</p>{body}{meta}</div>'
    return page(out, L, n)


def p_ai1(L, n):
    a = L['ai1']; prices = a['prices']
    for i, p in enumerate(market.PRICES):
        prices = prices.replace('{p%d}' % (i + 1), p)
    un = f'<div class="card col"><h3 style="font-size:12.5px;margin-bottom:5px;color:var(--ho)">{E(a["unlock"][0])}</h3>{bl(a["unlock"][1])}</div>'
    gr = f'<div class="card col"><h3 style="font-size:12.5px;margin-bottom:5px;color:var(--ho)">{E(a["grows"][0])}</h3>{bl(a["grows"][1])}</div>'
    pay = f'<h3 style="font-size:12.5px;margin:12px 0 6px;color:var(--ho)">{E(a["pay"][0])}</h3><div class="row">' + ''.join(f'<div class="card col"><span class="pill">{E(t)}</span><p style="margin-top:6px">{E(d)}</p></div>' for t, d in a['pay'][1]) + '</div>'
    warn = f'<div class="card" style="margin-top:12px;background:var(--van);color:var(--ink);border:0"><span class="b">{E(a["warn"][0])}</span> {E(a["warn"][1])}</div>'
    return page(head(a['kicker'], a['title'], a['intro']) + f'<div class="row">{un}{gr}</div><p style="margin-top:10px;color:#d9d2f5">{E(prices)}</p>' + pay + warn, L, n, True)


def p_ai2(L, n, lang):
    a = L['ai2']
    cards = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + ''.join(
        f'<div class="card"><div class="gs" style="font-size:11.5px;margin-bottom:3px">{i+1:02d} · {E(t)}</div><p style="color:#d9d2f5">{E(d)}</p><div style="margin-top:5px;font:600 6.6px GSF;letter-spacing:.08em;color:var(--ho)">{E(tg)}</div></div>'
        for i, (t, d, tg) in enumerate(a['offers'])) + '</div>'
    tb = a['table']
    rows = ''.join(f'<tr><td class="b">{E(r[0])}</td><td>{E(market.loc(r[1], lang))}</td><td>{E(market.loc(r[2], lang))}</td></tr>' for r in a['rows'])
    tab = f'<div class="kick" style="margin-top:12px">{E(tb["head"])}</div><table style="color:var(--ink)"><tr><th></th><th>{E(tb["us"])}</th><th>{E(tb["eu"])}</th></tr>{rows}</table><p style="margin-top:6px;font-size:8px;color:#b9b0de">{E(a["note"])}</p>'
    return page(f'<h2 style="font-size:20px"><em>{E(a["title"])}</em></h2>' + cards + tab, L, n, True)


def p_pricing(L, n):
    p = L['pricing']; lb = p['labels']
    cards = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">' + ''.join(
        f'<div class="card" style="border-top:5px solid {SVC_COL[i]}"><h3 style="font-size:12.5px;margin-bottom:3px">{E(t)}</h3><p>{E(d)}</p><p style="margin-top:5px"><span class="b">{E(lb["best"])}</span> {E(b)}</p><p style="margin-top:3px;color:var(--vi)"><span class="b">{E(lb["tip"])}</span> {E(tip)}</p></div>'
        for i, (t, d, b, tip) in enumerate(p['models'])) + '</div>'
    pay = f'<div class="card" style="background:var(--van);margin-top:10px"><span class="b">{E(p["pay"][0])}</span> {E(p["pay"][1])}</div>'
    return page(head(p['kicker'], p['title'], p['intro']) + cards + pay, L, n)


def p_market(L, n, lang):
    m = L['market']; c = m['cols']
    rows, lh, lsrc = market.table(lang)
    th = f'<tr><th>{E(c["service"])}</th><th>{E(c["us"])}</th><th>{E(c["eu"])}</th>' + (f'<th>{E(lh)}</th>' if lh else '') + f'<th>{E(c["based"])}</th></tr>'
    body = ''
    for name, (us, eu, lc, based) in zip(m['rows'], rows):
        cell = ''
        if lh:
            cell = '<td class="%s">%s</td>' % ('dag' if '†' in (lc or '') else '', E(lc or ''))
        body += f'<tr><td class="b">{E(name)}</td><td>{E(us)}</td><td>{E(eu)}</td>{cell}<td style="font-size:7.4px;color:var(--mut)">{E(based)}</td></tr>'
    local = f'<p style="margin-top:6px;font-size:8px;color:var(--mut)">{E(m["local_note"])}' + (f' · {E(lsrc)}' if lsrc else '') + f' · † = {DAG[lang]}</p>' if lh else ''
    warn = f'<div class="card" style="background:var(--van);margin:10px 0"><span class="b">{E(m["warn"][0])}</span> {E(m["warn"][1])}</div>'
    return page(head(m['kicker'], m['title'], m['intro']) + f'<table>{th}{body}</table>' + local + warn + f'<p style="font-size:8px;color:var(--mut)">{E(m["foot"])}</p>', L, n)


def p_find(L, n):
    f = L['find']; fm = f['formula']
    boxes = ''.join(f'<div class="card" style="text-align:center;flex:1;background:{"var(--vi)" if i == 2 else "var(--lav)"};color:{"#fff" if i == 2 else "var(--ink)"};font:600 8px GSF;letter-spacing:.08em;display:flex;align-items:center;justify-content:center;min-height:42px">{E(t)}</div>' + ('<div class="num" style="align-self:center">÷</div>' if i == 0 else '<div class="num" style="align-self:center">=</div>' if i == 1 else '<div class="num" style="align-self:center">→</div>' if i == 2 else '') for i, t in enumerate(fm[1]))
    prompts = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + ''.join(
        f'<div class="card" style="background:var(--ink);color:#fff"><div class="gs" style="font-size:10.5px;color:var(--ho);margin-bottom:3px">{i+1}. {E(t)}</div><p style="font-size:8.2px;color:#d9d2f5">{E(p)}</p></div>' for i, (t, p) in enumerate(f['prompts'])) + '</div>'
    return page(head(f['kicker'], f['title'], f['intro']) + f'<h3 style="font-size:13px;margin-bottom:6px">{E(fm[0])}</h3><div class="row" style="margin-bottom:8px">{boxes}</div>{bl(fm[2])}<div class="kick" style="margin-top:14px">{E(f["sugg"])}</div>{prompts}<p style="margin-top:9px;font-size:8px;color:var(--mut)">{E(f["foot"])}</p>', L, n)


def p_pack(L, n):
    k = L['pack']
    cols = '<div class="row">' + ''.join(
        f'<div class="card col" style="border-top:6px solid {SVC_COL[[0,1,2][i]]}"><div class="kick">{E(u)}</div><h3 style="font-size:17px">{E(t)}</h3><p style="color:var(--mut);margin:3px 0 6px">{E(d)}</p>{lst(items)}</div>'
        for i, (u, t, d, items) in enumerate(k['tiers'])) + '</div>'
    ad = f'<div class="card" style="margin-top:10px"><h3 style="font-size:12.5px;margin-bottom:4px">{E(k["addons"][0])}</h3>{bl(k["addons"][1])}</div>'
    st = f'<div class="card" style="background:var(--van);margin-top:10px"><span class="b">{E(k["set"][0])}</span> {E(k["set"][1])}</div>'
    return page(head(k['kicker'], k['title'], k['intro']) + cols + ad + st, L, n)


def p_tips(L, n):
    t = L['tips']
    def box(d, col):
        return f'<div class="card col" style="border-top:6px solid {col}"><div class="kick">{E(d[0])}</div><h3 style="font-size:12.5px;margin-bottom:5px">{E(d[1])}</h3>{lst(d[2])}</div>'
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
// cada página cresce (zoom) até preencher o A4 sem estourar; se mesmo em 1x não couber, encolhe
document.fonts.ready.then(()=>{document.querySelectorAll('.pg').forEach(pg=>{const f=pg.querySelector('.fit');if(!f)return;
const max=pg.clientHeight-pg.querySelector('.foot').offsetHeight-pg.offsetHeight*0+ -0 - 92;
let z=1.7;f.style.zoom=z;while(z>0.6&&f.getBoundingClientRect().height>max){z-=0.02;f.style.zoom=z}});document.body.dataset.ready='1'})</script>"""
    return f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><title>{E(L["meta"]["doc"])}</title><style>{CSS}</style><body>{"".join(pages)}{js}</body></html>'


def summary_json(lang):
    """dados do bloco-resumo no app (sem os textos longos do PDF)."""
    L = LANGS[lang]
    rows, lh, lsrc = market.table(lang)
    prices = L['ai1']['prices']
    for i, p in enumerate(market.PRICES):
        prices = prices.replace('{p%d}' % (i + 1), p)
    return {'ui': L['ui'], 'file': FILES[lang], 'langs': {k: {'name': v['meta']['langname'], 'file': FILES[k]} for k, v in LANGS.items()},
            'svc': [{'t': s['t'], 'd': s['d'], 'sold': s.get('sold'), 'effort': s.get('effort'), 'tags': s.get('tags')} for s in L['cat']['svc']],
            'ai': {'title': L['ai1']['title'], 'intro': L['ai1']['intro'], 'offers': [[a, b] for a, b, c in L['ai2']['offers']], 'prices': prices, 'warn': L['ai1']['warn']},
            'pricing': {'intro': L['pricing']['intro'], 'models': [[a, b, c] for a, b, c, d in L['pricing']['models']]},
            'market': {'cols': L['market']['cols'], 'rows': [{'s': n, 'us': r[0], 'eu': r[1], 'loc': r[2]} for n, r in zip(L['market']['rows'], rows)], 'local': lh,
                       'warn': L['market']['warn'], 'note': L['market']['local_note']},
            'pack': {'intro': L['pack']['intro'], 'tiers': [[u, t, d] for u, t, d, i in L['pack']['tiers']], 'set': L['pack']['set']},
            'tips': {'grow': L['tips']['grow'][2], 'stats': L['tips']['stats']}}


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
