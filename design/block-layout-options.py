#!/usr/bin/env python3
"""Generates design/block-layout-options.html: 3 layout proposals for lesson blocks, using the real content of lesson 1 part 1."""
PILLS = [('CRM', '#5869EE', '#fff', 6, 6), ('Tasks', '#EE5EA0', '#251E49', 0, 42), ('Collaboration', '#FF7073', '#251E49', 6, 78),
         ('AI Assistants', '#A677FC', '#251E49', 63, 6), ('HR &amp; Automation', '#FF9900', '#251E49', 67, 42), ('E-commerce', '#FFC800', '#251E49', 63, 78)]

def aio(scale=1.0):
    pills = ''.join(f'<span class="pill" style="left:{x}%;top:{y}%;background:{c};color:{f}">{n}</span>' for n, c, f, x, y in PILLS)
    return f'<div class="aio" style="--s:{scale}">{pills}<span class="core"><img src="../public/assets/brand/logo-horizontal-gradient-dark.svg" alt=""></span></div>'

TRANS = '<img class="trans" src="../public/assets/parts/transition.webp" alt="">'
P1 = ('Most small and mid-sized businesses still run on a patchwork: one tool for CRM, another for tasks, a messenger for the team, spreadsheets for everything else. '
      'Every one of those tools is a separate bill, a separate login and a separate place where information gets lost.',
      'That gap is your business. You bring one platform that replaces the patchwork, you set it up so it fits how the client actually works, and you stay with them as they grow. '
      '<b>The license is the door; your services are the house.</b>')
P2 = ('You may know the platform as <b>Bitrix24</b>. The company behind it has operated as Alaio since 2024, and now the product, the partner program and its materials carry the same name: <b>Alaio</b>. '
      'That&rsquo;s why this course says Alaio everywhere.')
BUL = [('What changes', 'The name and logo, partner badges and certificates, course and marketing materials and, over time, web addresses', True),
       ('What stays the same', 'The platform and your clients&rsquo; accounts, your partner status, discount and rules, your manager and your contacts', True),
       ('During the transition', 'Some links in this course still point to bitrix24 addresses. They work as usual', False),
       ('Coming soon', 'Official rebrand date and what changes for domains, accounts and partner materials', False)]
CALL = ('Talking to clients who know Bitrix24?', 'During the transition, say &ldquo;Alaio, formerly Bitrix24&rdquo;. It reassures clients that the product and their data are the same, only the name is new.')
CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
BULB = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></svg>'

def optA():
    b1 = f'''<div class="blk"><div class="txt"><span class="num">01.</span><h2>Why this partnership, why now<i class="pd"></i></h2><p class="lead">{P1[0]}</p><p>{P1[1]}</p></div>
      <div class="panel lav">{aio()}</div></div>'''
    bl = ''.join(f'<li class="{"k" if k else ""}"><span class="ck">{CHECK}</span><div><b>{t}</b>{d}</div></li>' for t, d, k in BUL)
    b2 = f'''<div class="blk flip"><div class="txt"><span class="num">02.</span><h2>Bitrix24 is becoming Alaio<i class="pd"></i></h2><p>{P2}</p><ul class="chk">{bl}</ul>
      <div class="note">{BULB}<div><b>{CALL[0]}</b>{CALL[1]}</div></div></div><div class="panel lav">{TRANS}</div></div>'''
    return f'''<style>
.A .blk{{display:grid;grid-template-columns:1.1fr .9fr;gap:0;background:#fff;border-radius:34px;margin-bottom:22px;overflow:hidden;box-shadow:0 12px 34px rgba(37,30,73,.06)}}
.A .blk.flip{{grid-template-columns:.9fr 1.1fr}}.A .blk.flip .panel{{order:-1}}
.A .txt{{padding:38px 42px}}.A .num{{font:300 15px var(--disp);letter-spacing:.08em;color:var(--violet);display:block;margin-bottom:10px}}
.A h2{{font:600 30px/1.15 var(--disp);letter-spacing:-.02em;margin-bottom:16px}}
.A p{{font-size:15.5px;line-height:1.65;color:rgba(37,30,73,.8);margin-bottom:12px}}.A p.lead{{font-size:17.5px;color:var(--ink)}}
.A .panel{{margin:14px;overflow:hidden;border-radius:26px;display:grid;place-items:center;padding:24px;min-height:300px}}.A .lav{{background:var(--lav)}}
.A .chk{{list-style:none;padding:0;margin:14px 0 18px;display:grid;gap:12px}}.A .chk li{{display:flex;gap:12px;font-size:14.5px;line-height:1.5;color:rgba(37,30,73,.78)}}
.A .chk b{{display:block;color:var(--ink);font-size:14.5px}}.A .ck{{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#EDE6FB;color:var(--violet);margin-top:1px}}
.A .chk li.k .ck{{background:var(--violet);color:#fff}}
.A .note{{display:flex;gap:12px;padding:16px 18px;border-radius:20px;background:var(--vanilla);color:var(--ink);font-size:14px;line-height:1.55}}.A .note b{{display:block}}.A .note svg{{flex:none;color:#B07A00;margin-top:2px}}
.A .trans{{width:210px;mix-blend-mode:multiply}}
</style><div class="A">{b1}{b2}</div>'''

def optB():
    tiles = ''.join(f'<div class="tile {"k" if k else ""}"><span class="ck">{CHECK}</span><b>{t}</b><p>{d}</p></div>' for t, d, k in BUL)
    return f'''<style>
.B .sec{{margin-bottom:46px}}.B .hd{{display:flex;align-items:baseline;gap:16px;border-bottom:1.5px solid rgba(37,30,73,.14);padding-bottom:14px;margin-bottom:26px}}
.B .hd span{{font:300 54px/1 var(--disp);letter-spacing:-.04em;color:rgba(37,30,73,.28)}}.B .hd h2{{font:600 32px var(--disp);letter-spacing:-.02em}}
.B .grid{{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:34px;align-items:center}}.B .grid.flip{{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}}.B .grid.flip .vis{{order:-1}}
.B .grid p{{font-size:16px;line-height:1.7;color:rgba(37,30,73,.82);margin-bottom:14px}}.B .grid p:first-child{{font-size:19px;line-height:1.55;color:var(--ink)}}
.B .vis{{border-radius:32px;background:linear-gradient(160deg,#F4EEFF,#FFF2CD);display:grid;place-items:center;padding:30px;min-height:290px}}
.B .trans{{width:200px;mix-blend-mode:multiply}}
.B .tiles{{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:22px}}
.B .tile{{border-radius:24px;padding:18px 20px;background:#fff;border:1.5px solid rgba(37,30,73,.1)}}.B .tile.k{{background:var(--violet);border-color:var(--violet);color:#fff}}
.B .tile .ck{{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#EDE6FB;color:var(--violet);margin-bottom:10px}}.B .tile.k .ck{{background:#FFD972;color:var(--ink)}}
.B .tile b{{display:block;font:600 16px var(--disp);margin-bottom:6px}}.B .tile p{{font-size:13.5px!important;line-height:1.5!important;margin:0!important;color:inherit!important;opacity:.88}}
.B .bubble{{margin-top:22px;display:flex;gap:16px;align-items:center;padding:20px 26px;background:var(--ink);color:#fff;border-radius:30px 30px 30px 8px}}
.B .bubble svg{{flex:none;color:#FFD972}}.B .bubble b{{display:block;font:600 16px var(--disp);color:#FFD972;margin-bottom:3px}}.B .bubble div{{font-size:14.5px;line-height:1.55;color:#E9E3F8}}
</style><div class="B">
<div class="sec"><div class="hd"><span>01</span><h2>Why this partnership, why now<i class="pd"></i></h2></div>
 <div class="grid"><div><p>{P1[0]}</p><p>{P1[1]}</p></div><div class="vis">{aio(.9)}</div></div></div>
<div class="sec"><div class="hd"><span>02</span><h2>Bitrix24 is becoming Alaio<i class="pd"></i></h2></div>
 <div class="grid flip"><div><p>{P2}</p></div><div class="vis">{TRANS}</div></div>
 <div class="tiles">{tiles}</div><div class="bubble">{BULB}<div><b>{CALL[0]}</b>{CALL[1]}</div></div></div></div>'''

def optC():
    pills = ''.join(f'<span class="pl {"k" if k else ""}"><i>{CHECK}</i>{t}</span>' for t, d, k in BUL[:2])
    rows = ''.join(f'<div class="row"><span class="dot"></span><div><b>{t}</b> {d}</div></div>' for t, d, k in BUL)
    return f'''<style>
.C .card{{position:relative;border-radius:40px;padding:42px 46px;margin-bottom:22px;overflow:hidden;display:grid;grid-template-columns:1.15fr .85fr;gap:30px;align-items:center}}
.C .card.flip{{grid-template-columns:.85fr 1.15fr}}.C .card.flip .art{{order:-1}}
.C .c1{{background:#F4EEFF}}.C .c2{{background:#FFF2CD}}
.C .card:after{{content:"";position:absolute;right:-60px;top:-70px;width:220px;height:220px;border-radius:50%;background:rgba(116,56,227,.1)}}.C .c2:after{{background:rgba(255,153,0,.14);right:auto;left:-60px}}
.C h2{{font:600 34px/1.1 var(--disp);letter-spacing:-.02em;margin-bottom:18px}}.C h2 em{{font-style:normal;color:var(--violet)}}
.C .big{{font:300 150px/.8 var(--disp);letter-spacing:-.05em;color:rgba(37,30,73,.08);position:absolute;right:40px;bottom:16px}}.C .c2 .big{{right:auto;left:40px}}
.C .body{{position:relative;z-index:1}}.C .body p{{font-size:16px;line-height:1.7;color:rgba(37,30,73,.82);margin-bottom:12px}}.C .lead{{font-size:21px!important;line-height:1.45!important;font-family:var(--disp);font-weight:500;color:var(--ink)!important}}
.C .art{{display:grid;place-items:center}}.C .trans{{width:200px;mix-blend-mode:multiply;border-radius:20px}}
.C .tags{{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 14px}}.C .pl{{display:inline-flex;gap:8px;align-items:center;padding:9px 16px 9px 10px;border-radius:99px;background:#fff;font:600 14px var(--disp)}}
.C .pl i{{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--ink);color:#fff}}.C .pl.k:first-child i{{background:#FF9900;color:var(--ink)}}
.C .row{{display:flex;gap:12px;font-size:14.5px;line-height:1.55;color:rgba(37,30,73,.8);margin-bottom:8px}}.C .dot{{flex:none;width:9px;height:9px;border-radius:50%;background:var(--violet);margin-top:7px}}.C .row b{{color:var(--ink)}}
.C .cta{{margin-top:16px;display:flex;gap:12px;align-items:center;background:var(--violet);color:#fff;border-radius:26px 26px 26px 6px;padding:16px 20px;font-size:14.5px;line-height:1.5}}.C .cta svg{{flex:none;color:#FFD972}}.C .cta b{{display:block;color:#FFD972}}
</style><div class="C">
<div class="card c1"><span class="big">01</span><div class="body"><h2>Why this partnership, <em>why now</em><i class="pd"></i></h2><p class="lead">{P1[0]}</p><p>{P1[1]}</p></div><div class="art">{aio(.85)}</div></div>
<div class="card c2 flip"><span class="big">02</span><div class="body"><h2>Bitrix24 is becoming <em>Alaio</em><i class="pd"></i></h2><p class="lead">{P2}</p><div class="tags">{pills}</div>{rows}<div class="cta">{BULB}<div><b>{CALL[0]}</b>{CALL[1]}</div></div></div><div class="art">{TRANS}</div></div></div>'''

CSS = '''
:root{--ink:#251E49;--violet:#7438E3;--lav:#F4EEFF;--vanilla:#FFF2CD;--font:'Inter',system-ui,sans-serif;--disp:'Google Sans Flex','Inter',sans-serif}
*{box-sizing:border-box;margin:0}body{font-family:var(--font);color:var(--ink);background:#F4F4F4;padding:30px 40px;width:1340px;-webkit-font-smoothing:antialiased}
.tag{display:inline-block;background:var(--ink);color:#fff;font:700 12px var(--font);padding:5px 12px;border-radius:99px;margin-bottom:8px}.what{font-size:14px;line-height:1.55;color:rgba(37,30,73,.75);max-width:78em;margin-bottom:16px}
.opt{margin-bottom:56px}.pd{display:inline-block;width:.16em;height:.16em;margin-left:.08em;border-radius:50%;background:var(--violet)}
.aio{position:relative;width:410px;height:260px}.pill{position:absolute;padding:8px 15px;border-radius:99px;font:600 13px var(--disp);box-shadow:0 8px 18px rgba(37,30,73,.16);white-space:nowrap}
.core{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:108px;height:108px;border-radius:34px 34px 34px 11px;background:#fff;box-shadow:0 14px 34px rgba(116,56,227,.3),0 0 0 6px rgba(166,119,252,.18)}.core img{width:80px}
.aio{transform:scale(var(--s,1));transform-origin:center}
'''
html = f'''<!doctype html><html><head><meta charset="utf-8"><title>Block layouts</title><link rel="stylesheet" href="../public/assets/fonts/inter.css"><style>{CSS}</style></head><body>
<div class="opt"><span class="tag">Opção A · Painéis divididos</span><p class="what">Cada bloco vira um cartão com duas metades de altura igual: texto de um lado e um painel lavanda com a imagem do outro, alternando. As imagens ficam centralizadas no painel (o fundo branco delas some, sem retângulo solto), os tópicos viram lista com check e a dica vira um aviso Vanilla dentro do próprio texto.</p>{optA()}</div>
<div class="opt"><span class="tag">Opção B · Editorial</span><p class="what">Sem cartões grandes: cada bloco começa com número e título grandes sobre uma linha fina. O conteúdo fica em grade 7/5, com a imagem num quadro em degradê da marca. Os tópicos viram 4 mini-cartões (os essenciais em violeta) e a dica vira um balão Midnight Ink com a forma de balão do brandbook.</p>{optB()}</div>
<div class="opt"><span class="tag">Opção C · Blocos de cor da marca</span><p class="what">Cada bloco é um cartão grande em uma cor da marca (Lavender Mist, depois Vanilla Glow), alternando, com número gigante translúcido, título com a palavra de ênfase em violeta e primeira frase em destaque. É a mais expressiva e a que mais usa os elementos do brandbook (cantos, balão, círculos).</p>{optC()}</div>
</body></html>'''
open('/home/user/alaio-fast-start/design/block-layout-options.html', 'w').write(html)
print('ok')
