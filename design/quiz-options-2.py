# Five quiz layouts built on the app's own theme (Aurora skin: Soft Cloud, 28px cards, 110px cut corner, Google Sans Flex + Inter, tool colours, the dock).
# Loads the real app CSS, so tokens and fonts are the app's. Preview only, not wired to the app.
I = {
 'home':'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>','globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 'bag':'<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 016 0"/>','check':'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 'book':'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1V5z"/><path d="M12 6v13"/>','buoy':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
 'play':'<rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="M10.5 9.5v5l4.5-2.5-4.5-2.5z"/>','search':'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>','arrow':'<path d="M5 12h14M13 6l6 6-6 6"/>','redo':'<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4"/>','bolt':'<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>'}
def ic(n,s=18): return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{I[n]}</svg>'
T=[('Cloud & On-premise','#5869EE','#fff','globe',[('book','Course','Cloud or On-premise?'),('buoy','Helpdesk','Cloud vs On-premise versions'),('play','Videos','Walkthroughs by partners'),('search','Web','Read more online')]),
   ('Plans & pricing','#FFC800','#251E49','bag',[('book','Course','Plans and savings'),('buoy','Helpdesk','Free plan features'),('play','Videos','Walkthroughs by partners'),('search','Web','Read more online')]),
   ('Platform & pitch','#FF7073','#251E49','home',[('book','Course','Alaio in numbers'),('buoy','Helpdesk','Getting started'),('play','Videos','Walkthroughs by partners'),('search','Web','Read more online')])]
OPTS=['An all-in-one work platform','A CRM for sales teams only','A messenger for team chat','A website builder']
Q='What is Alaio?'; DESC='You know the platform well. Close a few gaps before your first client call.'
def lk_rows(items,cls='lr'): return ''.join(f'<a class="lr"><i>{ic(i,15)}</i><b>{k}</b><span>{c}</span></a>' for i,k,c in items)
def lk_icons(items): return ''.join(f'<a class="lq" title="{k}: {c}">{ic(i,15)}</a>' for i,k,c in items)
def opts(cls,sel,l=True): return ''.join(f'<button class="{cls}{" on" if i==sel else ""}">{f"<i>{chr(65+i)}</i>" if l else ""}<span>{o}</span></button>' for i,o in enumerate(OPTS))
def segs(cur,n=20): return ''.join(f'<i class="{"d" if i<cur else "c" if i==cur else ""}"></i>' for i in range(n))

def tA(): return ''.join('<div class="Ac" style="--tc:%s;--tcf:%s"><div class="Ach"><i>%s</i><b>%s</b></div>%s</div>' % (c,f,ic(n,18),t,lk_rows(l)) for t,c,f,n,l in T)
def tB(): return ''.join('<div class="Bt" style="--tc:%s;--tcf:%s"><i>%s</i><div><b>%s</b>%s</div></div>' % (c,f,ic(n,18),t,lk_rows(l[:2],'Blr')) for t,c,f,n,l in T)
def tC(): return ''.join('<div class="Cc" style="--tc:%s;--tcf:%s"><i>%s</i><b>%s</b>%s</div>' % (c,f,ic(n,16),t,lk_icons(l)) for t,c,f,n,l in T)
def tD(): return ''.join('<div class="Dt" style="--tc:%s;--tcf:%s"><i>%s</i><b>%s</b>%s</div>' % (c,f,ic(n,18),t,lk_rows(l[:3],'Dlr')) for t,c,f,n,l in T)
def tE(): return ''.join('<div class="Et" style="--tc:%s;--tcf:%s"><i>%s</i><b>%s</b>%s</div>' % (c,f,ic(n,18),t,lk_rows(l[:2],'Elr')) for t,c,f,n,l in T)
V=[]
# A · Aurora: hero-style result card with the 110px cut corner; question card white with segments
V.append(('A','Aurora','Cartão com o canto recortado do hero. Resultado em degradê da marca, depois um cartão por tema com o brilho circular das lições.',
 f'<div class="A"><div class="gchip">Question 8 / 20</div><div class="Aseg">{segs(7)}</div><h3>{Q}</h3><div class="Aopts">{opts("Ao",0)}</div></div>',
 f'<div class="A Ares"><div class="Ahero"><div class="gchip w">12 / 20</div><h3>Power User</h3><p>{DESC}</p></div><div class="Alist">{tA()}</div></div>'))
# B · Lesson band: gradient band like the lesson header, white sheet with options overlapping
V.append(('B','Lesson band','Mesma faixa em degradê do cabeçalho das lições, com as opções num cartão branco que sobe sobre ela.',
 f'<div class="B"><div class="Bband"><div class="gchip w">Question 8 / 20</div><h3>{Q}</h3><div class="Bseg">{segs(7)}</div></div><div class="Bsheet">{opts("Bo",0)}</div></div>',
 f'<div class="B Bres"><div class="Bband"><div class="gchip w">12 / 20</div><h3>Power User</h3><p>{DESC}</p></div><div class="Bsheet">{tB()}<div class="Bmore">{lk_icons(T[0][4][2:])}<span>Videos and web for every topic</span></div></div></div>'))
# C · Dock: the Midnight Ink dock the learner already knows from "Lesson completed"
V.append(('C','Dock','Usa o dock em Midnight Ink que já aparece em "Lesson completed" (pontinhos, brilho, botão amarelo). Temas em cartões claros abaixo.',
 f'<div class="C"><div class="Cdock"><div class="Cdots">{segs(7)}</div><h3>{Q}</h3><div class="Copts">{opts("Co",0,False)}</div></div></div>',
 f'<div class="C"><div class="Cdock fin"><span class="Cok">{ic("check",34)}</span><small>QUIZ COMPLETED</small><h3>Power User</h3><p>{DESC}</p><div class="Cxp">12 / 20</div></div><div class="Cl">{tC()}</div><div class="Ccap">Course · Helpdesk · Videos · Web</div></div>'))
# D · Cloud: Soft Cloud, big white card, lavender pills, violet selected, result split
V.append(('D','Cloud','Mais calmo: cartão branco, opções em pílulas lavanda, seleção em violeta. Resultado em dois cartões lado a lado.',
 f'<div class="D"><div class="Dtop"><span>8 / 20</span><div class="Dbar"><i style="width:40%"></i></div></div><h3>{Q}</h3><div class="Dopts">{opts("Do",0,False)}</div></div>',
 f'<div class="D Dres"><div class="Dscore"><div class="Dring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" stroke-dasharray="196 327"/></svg><b>12</b></div><div><h3>Power User</h3><p>{DESC}</p></div></div><div class="Dgrid">{tD()}</div></div>'))
# E · Tool glow: the question card takes the colour of its tool, like the lesson cards
V.append(('E','Tool glow','A pergunta ganha o brilho da cor da ferramenta do tema (como os cartões das lições). Resultado com escala em degradê e marcador.',
 f'<div class="E" style="--tc:#FFC800;--tcf:#251E49"><div class="Etag"><i>{ic("bag",16)}</i>Plans & pricing<span>8 / 20</span></div><h3>{Q}</h3><div class="Eopts">{opts("Eo",0)}</div></div>',
 f'<div class="E Eres"><div class="Escale"><div class="Etrack"><i style="left:50%"></i></div><div class="Elv"><span>Cold Boot</span><span>Sandbox</span><span class="on">Power User</span><span>Architect</span><span>Root</span></div></div><h3>Power User <small>12 / 20</small></h3><p>{DESC}</p><div class="Egrid">{tE()}</div></div>'))
CSS='''
body{padding:28px;background:#F4F4F4!important;background-image:none!important}h1{font:700 22px var(--font-display);margin:0 0 4px}.sub{margin:0 0 24px;color:var(--k-ink3)}
.opt{margin:0 0 44px}.opt>h2{font:700 15px var(--font-display);margin:0 0 2px}.opt>p{margin:0 0 12px;color:var(--k-ink3);font-size:13px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}.pair>div{min-width:0}
h3{margin:0;font:600 26px/1.15 var(--font-display);color:var(--k-ink)}button{font:inherit;cursor:pointer;border:0;background:none;color:inherit;text-align:left}
.gchip{display:inline-flex;align-self:flex-start;width:fit-content;font:600 12px var(--font);padding:6px 12px;border-radius:99px;background:var(--k-card2);color:#251E49}.gchip.w{background:rgba(255,255,255,.92)}
.lr{display:flex;align-items:baseline;gap:8px;padding:6px 0;font-size:12.5px;border-top:1px solid var(--k-line);color:var(--k-ink2)}.lr i{display:inline-grid;align-self:center;color:var(--k-ink3)}.lr b{font:700 10.5px var(--font);text-transform:uppercase;letter-spacing:.06em;min-width:62px;color:var(--k-ink)}.lr span{flex:1}
.lq{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(37,30,73,.07);color:#251E49}
/* A */
.A{background:var(--k-card);border-radius:28px 28px 28px 110px;padding:28px 30px 36px;box-shadow:var(--glow);display:flex;flex-direction:column;gap:16px;border:1px solid var(--k-line)}
.Aseg,.Bseg,.Cdots{display:flex;gap:4px}.Aseg i,.Bseg i,.Cdots i{flex:1;height:5px;border-radius:9px;background:var(--k-line)}.Aseg i.d{background:#251E49}.Aseg i.c{background:#7438E3}
.Aopts{display:grid;gap:8px}.Ao{display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:18px;background:var(--k-card2)}.Ao i{font:700 12px var(--font);font-style:normal;color:#7438E3;width:14px}.Ao.on{background:#7438E3;color:#fff}.Ao.on i{color:#FFD972}
.Ares{padding:0;background:none;border:0;box-shadow:none;border-radius:0}.Ahero{border-radius:28px 28px 28px 110px;padding:30px 32px 44px;color:#fff;background:radial-gradient(360px 280px at 92% 0,rgba(255,217,114,.95),transparent 64%),radial-gradient(420px 320px at 100% 40%,rgba(255,138,243,.75),transparent 66%),linear-gradient(160deg,#A677FC 0%,#7438E3 62%);box-shadow:0 30px 60px rgba(116,56,227,.28)}
.Ahero h3{color:#fff;font-size:38px;margin:14px 0 6px}.Ahero p{margin:0;color:rgba(255,255,255,.92);max-width:34ch}
.Alist{display:grid;gap:12px;margin-top:14px}.Ac{position:relative;overflow:hidden;background:var(--k-card);border:1px solid var(--k-line);border-radius:28px;padding:16px 20px 12px;box-shadow:var(--glow)}.Ac:after{content:"";position:absolute;right:-36px;top:-36px;width:110px;height:110px;border-radius:50%;background:var(--tc);opacity:.38}
.Ach{display:flex;align-items:center;gap:12px;margin-bottom:6px;position:relative;z-index:1}.Ach i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--tc);color:var(--tcf)}.Ach b{font:600 16px var(--font-display)}.Ac .lr{position:relative;z-index:1}
/* B */
.B{display:flex;flex-direction:column}.Bband{border-radius:28px 28px 56px 56px;padding:26px 30px 70px;color:#fff;background:radial-gradient(520px 380px at 94% 0,rgba(255,217,114,.9),transparent 62%),radial-gradient(560px 400px at 6% 125%,#FF7073,transparent 66%),linear-gradient(160deg,#A677FC 0%,#7438E3 70%)}
.Bband h3{color:#fff;font-size:34px;margin:12px 0 14px}.Bband p{margin:0;color:rgba(255,255,255,.92)}.Bseg i{background:rgba(255,255,255,.3)}.Bseg i.d{background:#fff}.Bseg i.c{background:#FFD972}
.Bsheet{margin:-44px 14px 0;background:var(--k-card);border:1px solid var(--k-line);border-radius:28px;padding:14px;box-shadow:0 18px 40px rgba(37,30,73,.12);display:grid;gap:8px}
.Bo{display:flex;gap:12px;align-items:center;padding:15px 16px;border-radius:18px;border:1.5px solid var(--k-line);font-weight:500}.Bo i{font:700 12px var(--font);font-style:normal;color:var(--k-ink3);width:14px}.Bo.on i{color:#7438E3}.Bo.on{border-color:#7438E3;background:#F4EEFF}
.Bt{display:flex;gap:14px;padding:10px 6px}.Bt>i{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:14px;background:var(--tc);color:var(--tcf)}.Bt>div{flex:1}.Bt>div>b{display:block;font:600 15px var(--font-display);margin-bottom:2px}.Bt+.Bt{border-top:1px solid var(--k-line)}.Bmore{display:flex;align-items:center;gap:6px;padding:8px 6px 2px;border-top:1px solid var(--k-line);font-size:12px;color:var(--k-ink3)}.Bmore span{margin-left:8px}
/* C */
.C{display:flex;flex-direction:column;gap:12px}.Cdock{position:relative;overflow:hidden;border-radius:42px;color:#fff;padding:32px 34px;background:radial-gradient(520px 360px at 100% 0,rgba(116,56,227,.85),transparent 62%),radial-gradient(460px 320px at 0 110%,rgba(255,138,243,.5),transparent 62%),radial-gradient(420px 260px at 60% 120%,rgba(255,217,114,.4),transparent 62%),radial-gradient(rgba(255,255,255,.12) 1px,transparent 1.5px) 0 0/26px 26px,#251E49;box-shadow:0 34px 70px rgba(37,30,73,.3)}
.Cdock h3{color:#fff;margin:18px 0 16px;font-size:28px}.Cdots i{background:rgba(255,255,255,.2)}.Cdots i.d{background:#FFD972}.Cdots i.c{background:#fff}
.Copts{display:grid;grid-template-columns:1fr 1fr;gap:10px}.Co{padding:16px;border-radius:20px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);font-weight:500;min-height:78px}.Co.on{background:#FFD972;color:#251E49;border-color:#FFD972}
.Cdock.fin{text-align:center}.Cok{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:50%;border:3px solid #FFD972;color:#FFD972}.Cdock.fin small{display:block;margin-top:12px;font:700 11px var(--font);letter-spacing:.08em;color:#FFD972}.Cdock.fin h3{margin:6px 0 8px;font-size:38px}.Cdock.fin p{margin:0 auto;max-width:34ch;color:#E0D9F5;font-size:14px}.Cxp{display:inline-block;margin-top:14px;padding:8px 18px;border-radius:99px;background:rgba(255,217,114,.14);border:1px solid rgba(255,217,114,.45);font-weight:700;color:#fff}
.Cl{display:grid;gap:8px}.Cc{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:22px;background:var(--k-card);border:1px solid var(--k-line);box-shadow:var(--glow)}.Cc>i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--tc);color:var(--tcf)}.Cc b{flex:1;font:600 14px var(--font-display)}.Cc .lq{width:28px;height:28px;margin-left:-4px}.Ccap{text-align:center;font-size:12px;color:var(--k-ink3)}
/* D */
.D{background:var(--k-card);border:1px solid var(--k-line);border-radius:28px;padding:28px 30px;box-shadow:var(--glow);display:flex;flex-direction:column;gap:20px}.Dtop{display:flex;align-items:center;gap:12px;font:600 12px var(--font);color:var(--k-ink3)}.Dbar{flex:1;height:6px;border-radius:9px;background:var(--k-card2)}.Dbar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#7438E3,#A677FC,#FF8AF3)}
.D h3{font-size:30px}.Dopts{display:grid;gap:8px}.Do{padding:15px 22px;border-radius:99px;background:var(--k-card2);font-weight:500}.Do.on{background:#7438E3;color:#fff}
.Dres{background:none;border:0;box-shadow:none;padding:0;gap:14px}.Dscore{display:flex;gap:20px;align-items:center;background:var(--k-card);border:1px solid var(--k-line);border-radius:28px;padding:22px 26px;box-shadow:var(--glow)}.Dscore p{margin:6px 0 0;color:var(--k-ink2);font-size:14px}
.Dring{position:relative;flex:none;width:92px;height:92px}.Dring svg{transform:rotate(-90deg)}.Dring circle{fill:none;stroke-width:9;stroke-linecap:round}.Dring .bg{stroke:#F4EEFF}.Dring .fg{stroke:#7438E3}.Dring b{position:absolute;inset:0;display:grid;place-items:center;font:700 30px var(--font-display)}
.Dgrid{display:grid;grid-template-columns:1fr;gap:12px}.Dt{position:relative;overflow:hidden;background:var(--k-card);border:1px solid var(--k-line);border-radius:28px;padding:16px 20px 10px;box-shadow:var(--glow)}.Dt:before{content:"";position:absolute;left:0;top:18px;bottom:18px;width:5px;border-radius:0 6px 6px 0;background:var(--tc)}.Dt>i{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--tc);color:var(--tcf);vertical-align:middle;margin-right:10px}.Dt>b{font:600 15px var(--font-display)}.Dt .lr{margin-top:0}.Dt .lr:first-of-type{margin-top:8px}
/* E */
.E{position:relative;overflow:hidden;background:var(--k-card);border:1px solid var(--k-line);border-radius:28px;padding:26px 30px 32px;box-shadow:var(--glow);display:flex;flex-direction:column;gap:16px}.E:after{content:"";position:absolute;right:-50px;top:-50px;width:190px;height:190px;border-radius:50%;background:var(--tc);opacity:.34;pointer-events:none}
.Etag{display:flex;align-items:center;gap:10px;font:600 13px var(--font);position:relative;z-index:1}.Etag i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--tc);color:var(--tcf)}.Etag span{margin-left:auto;margin-right:48px;color:var(--k-ink3)}
.E h3{font-size:30px;position:relative;z-index:1}.Eopts{display:grid;grid-template-columns:1fr 1fr;gap:10px;position:relative;z-index:1}.Eo{display:flex;flex-direction:column;gap:14px;padding:14px 16px;border-radius:20px;border:1.5px solid var(--k-line);background:var(--k-card);min-height:92px;font-weight:500}.Eo i{font:700 11px var(--font);font-style:normal;color:var(--k-ink3)}.Eo.on{border-color:#251E49;background:#251E49;color:#fff}.Eo.on i{color:#fff}
.Eres{gap:14px}.Escale{position:relative;z-index:1;padding-right:40px}.Etrack{position:relative;height:8px;border-radius:9px;background:linear-gradient(90deg,#A677FC,#7438E3 40%,#FF8AF3 75%,#FFD972)}.Etrack i{position:absolute;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#fff;border:5px solid #251E49}
.Elv{display:flex;justify-content:space-between;margin-top:10px;font:600 10.5px var(--font);color:var(--k-ink3)}.Elv .on{color:#251E49;font-weight:700}
.Eres h3 small{font:500 15px var(--font);color:var(--k-ink3);margin-left:8px;position:relative;z-index:1}.Eres>p{margin:0;color:var(--k-ink2);font-size:14px;position:relative;z-index:1}
.Egrid{display:grid;grid-template-columns:1fr;gap:10px;position:relative;z-index:1}.Et{position:relative;overflow:hidden;border-radius:22px;padding:12px 16px 6px;background:color-mix(in srgb,var(--tc) 12%,var(--k-card));border:1px solid color-mix(in srgb,var(--tc) 40%,var(--k-card))}.Et>i{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--tc);color:var(--tcf);vertical-align:middle;margin-right:8px}.Et>b{font:600 14px var(--font-display)}.Et .lr{border-color:color-mix(in srgb,var(--tc) 35%,transparent)}.Et .lr:first-of-type{margin-top:8px}
'''
head='''<!doctype html><html data-skin="A" data-theme="light"><meta charset=utf-8><title>Quiz: 5 layouts in the app theme</title>
<link rel="stylesheet" href="../public/assets/fonts/inter.css"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@500;600&display=swap">
<link rel="stylesheet" href="../public/css/content.css"><link rel="stylesheet" href="../public/css/app.css"><link rel="stylesheet" href="../public/css/c.css"><link rel="stylesheet" href="../public/css/skins.css">'''
html=head+f'<style>{CSS}</style><body><h1>Self-assessment: 5 layouts in the app theme</h1><p class=sub>Esquerda: pergunta. Direita: resultado, com descrição curta e legendas dos materiais.</p>'
for k,n,d,q,r in V: html+=f'<section class=opt><h2>{k} · {n}</h2><p>{d}</p><div class=pair><div>{q}</div><div>{r}</div></div></section>'
open('quiz-options-2.html','w').write(html)
