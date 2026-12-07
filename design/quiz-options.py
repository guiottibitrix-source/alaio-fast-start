# Five minimal layouts for the self-assessment quiz (question + result), brand colours only. Static preview, not wired to the app.
I = {
 'home':'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>','globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 'bag':'<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 016 0"/>','check':'<path d="M5 12.5l4.5 4.5L19 7.5"/>','users':'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><path d="M16 5a3 3 0 010 6M18 14c2 .6 3 2.4 3 5"/>',
 'book':'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1V5z"/><path d="M12 6v13"/>','buoy':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
 'play':'<rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="M10.5 9.5v5l4.5-2.5-4.5-2.5z"/>','search':'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>','arrow':'<path d="M5 12h14M13 6l6 6-6 6"/>','back':'<path d="M19 12H5M11 6l-6 6 6 6"/>'}
def ic(n,s=18): return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{I[n]}</svg>'
TOPICS=[('Cloud & On-premise','#5869EE','#fff','globe'),('Plans & pricing','#FFC800','#251E49','bag'),('Platform & pitch','#FF7073','#251E49','home'),('Tasks & documents','#EE5EA0','#251E49','check')]
LINKS=[('book','Course'),('buoy','Helpdesk'),('play','YouTube'),('search','Web')]
OPTS=['An all-in-one work platform','A CRM for sales teams only','A messenger for team chat','A website builder']
Q='What is Alaio?'
def links(): return ''.join(f'<a title="{t}">{ic(i,16)}</a>' for i,t in LINKS)
def study(cls):  # topic rows: tool colour + icon, links as icon-only buttons
    return ''.join(f'<div class="{cls}" style="--tc:{c};--tf:{f}"><i>{ic(n,18)}</i><b>{t}</b><span class="lk">{links()}</span></div>' for t,c,f,n in TOPICS)
def opts(cls,sel=0): return ''.join(f'<button class="{cls}{" on" if i==sel else ""}"><i>{"ABCD"[i]}</i><span>{o}</span></button>' for i,o in enumerate(OPTS))
def dots(n=20,cur=7,cls='dot'): return ''.join(f'<i class="{cls}{" done" if i<cur else " cur" if i==cur else ""}"></i>' for i in range(n))

V=[]
# A: centred card, thin line progress, row options
V.append(('A','Focus','Cartão centrado, linha fina de progresso, opções em linhas',
 f'<div class="a"><div class="a-top"><span>8 / 20</span><div class="a-line"><i style="width:40%"></i></div></div><h3>{Q}</h3><div class="a-opts">{opts("a-o",0)}</div></div>',
 f'<div class="a a-res"><div class="a-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" stroke-dasharray="196 327"/></svg><b>12</b><small>/ 20</small></div><h3>Power User</h3><div class="a-study">{study("a-s")}</div><button class="a-btn">Again</button></div>'))
# B: split, dark question panel + light options
V.append(('B','Split','Duas colunas: pergunta em tinta, opções em claro',
 f'<div class="b"><div class="b-l"><b>08</b><small>/ 20</small><h3>{Q}</h3></div><div class="b-r">{opts("b-o",0)}</div></div>',
 f'<div class="b b-res"><div class="b-l"><small>Level</small><h3 class="big">Power<br>User</h3><b>12<small> / 20</small></b></div><div class="b-r">{study("b-s")}</div></div>'))
# C: 2x2 tiles, dots progress
V.append(('C','Tiles','Opções em blocos 2×2, progresso em pontos',
 f'<div class="c"><div class="c-dots">{dots()}</div><h3>{Q}</h3><div class="c-grid">{opts("c-o",1)}</div></div>',
 f'<div class="c c-res"><div class="c-dots">{dots(20,20)}</div><h3 class="big">Power User</h3><p class="sc">12 / 20</p><div class="c-chips">{"".join(f"<a style=--tc:{c};--tf:{f}><i>{ic(n,16)}</i>{t}</a>" for t,c,f,n in TOPICS)}</div></div>'))
# D: typographic dark, hairlines
V.append(('D','Type','Tipográfico em tinta, só linhas finas, sem caixas',
 f'<div class="d"><small>08 — 20</small><h3>{Q}</h3><div class="d-opts">{"".join(f"<button class=\"d-o{chr(32)+chr(111)+chr(110) if i==2 else chr(32)}\"><i>{chr(65+i)}</i><span>{o}</span></button>" for i,o in enumerate(OPTS))}</div></div>',
 f'<div class="d d-res"><small>12 / 20</small><h3 class="big">Power User</h3><div class="d-study">{study("d-s")}</div></div>'))
# E: light, segmented progress, pill options 2 cols, scale result
V.append(('E','Scale','Claro, progresso segmentado, resultado numa escala de 5 níveis',
 f'<div class="e"><div class="e-seg">{dots(20,7,"seg")}</div><h3>{Q}</h3><div class="e-grid">{opts("e-o",3)}</div></div>',
 f'<div class="e e-res"><div class="e-scale">{"".join(f"<i class=\"{chr(111)+chr(110) if n==3 else chr(32)}\">{n}</i>" for n in range(1,6))}</div><h3 class="big">Power User</h3><p class="sc">12 / 20</p><div class="e-ico">{"".join(f"<a title=\"{t}\" style=--tc:{c};--tf:{f}>{ic(n,22)}</a>" for t,c,f,n in TOPICS)}</div></div>'))

CSS='''
@font-face{font-family:Inter;src:url(../public/assets/fonts/inter-latin.woff2);font-weight:400 700}
*{box-sizing:border-box}body{margin:0;background:#F4F1FB;font:14px/1.45 Inter,system-ui,sans-serif;color:#251E49;padding:32px}
h1{font:700 22px Inter;margin:0 0 4px}.sub{color:#6b6490;margin:0 0 28px}
.opt{margin:0 0 40px}.opt>h2{font:700 15px Inter;margin:0 0 2px}.opt>p{margin:0 0 12px;color:#6b6490;font-size:13px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}.fr{border-radius:28px;overflow:hidden;min-height:420px;display:grid}
button{font:inherit;cursor:pointer;border:0;background:none;color:inherit;text-align:left}
h3{margin:0;font:700 24px/1.2 Inter}h3.big{font-size:40px;line-height:1.05;letter-spacing:-.02em}
.lk{display:flex;gap:6px}.lk a{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(37,30,73,.07);color:#251E49}
/* A */
.fr.fa{background:#fff;box-shadow:0 1px 0 rgba(37,30,73,.06),0 18px 40px rgba(37,30,73,.08)}
.a{padding:34px 36px;display:flex;flex-direction:column;gap:22px;justify-content:center}.a-top{display:flex;align-items:center;gap:14px;font-size:12px;color:#8a84a8}.a-line{flex:1;height:3px;background:#ece8f7;border-radius:9px}.a-line i{display:block;height:100%;background:#7438E3;border-radius:9px}
.a-opts{display:grid;gap:8px}.a-o{display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:14px;border:1px solid #e6e1f4}.a-o i{font:600 12px Inter;font-style:normal;color:#8a84a8;width:16px}.a-o.on{border-color:#7438E3;background:#F6F1FF}.a-o.on i{color:#7438E3}
.a-res{align-items:center;text-align:center}.a-ring{position:relative;width:120px;height:120px}.a-ring svg{transform:rotate(-90deg)}.a-ring circle{fill:none;stroke-width:8;stroke-linecap:round}.a-ring .bg{stroke:#ece8f7}.a-ring .fg{stroke:#7438E3}.a-ring b{position:absolute;inset:0;display:grid;place-items:center;font:700 32px Inter;padding-bottom:12px}.a-ring small{position:absolute;left:0;right:0;bottom:30px;color:#8a84a8;font-size:12px}
.a-study{display:grid;gap:8px;width:100%}.a-s{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:14px;background:#faf8ff;text-align:left}.a-s i{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--tc);color:var(--tf)}.a-s b{flex:1;font-weight:600;font-size:13px}
.a-btn{padding:10px 22px;border-radius:99px;border:1px solid #d9d2ee;font-weight:600;font-size:13px}
/* B */
.fr.fb{background:#fff}.b{display:grid;grid-template-columns:.9fr 1.1fr}.b-l{background:#251E49;color:#fff;padding:32px 28px;display:flex;flex-direction:column;gap:14px;justify-content:center}.b-l>b{font:700 56px/1 Inter;letter-spacing:-.03em}.b-l small{color:rgba(255,255,255,.55);font-size:13px}.b-l>b small{font-size:18px}
.b-r{padding:28px 24px;display:flex;flex-direction:column;gap:6px;justify-content:center}.b-o{display:flex;gap:12px;padding:14px 12px;border-bottom:1px solid #eee9f8;align-items:center}.b-o i{font:600 12px Inter;font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;border:1px solid #d9d2ee}.b-o.on{background:#F6F1FF;border-radius:12px;border-color:transparent}.b-o.on i{background:#7438E3;color:#fff;border-color:#7438E3}
.b-s{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #eee9f8}.b-s i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--tc);color:var(--tf)}.b-s b{flex:1;font-weight:600;font-size:13px}
/* C */
.fr.fc{background:#F0EBFC}.c{padding:30px 32px;display:flex;flex-direction:column;gap:20px;justify-content:center}.c-dots{display:flex;gap:5px}.dot{width:100%;max-width:14px;height:5px;border-radius:9px;background:#d9d2ee}.dot.done{background:#251E49}.dot.cur{background:#7438E3}
.c-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.c-o{display:flex;flex-direction:column;gap:22px;padding:16px;border-radius:20px;background:#fff;min-height:104px}.c-o i{font:700 12px Inter;font-style:normal;color:#8a84a8}.c-o span{font-weight:600}.c-o.on{background:#251E49;color:#fff}.c-o.on i{color:#FFD972}
.c-res{align-items:flex-start}.sc{margin:0;color:#6b6490;font-size:16px}.c-chips{display:flex;flex-wrap:wrap;gap:8px}.c-chips a{display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:99px;background:#fff;font-weight:600;font-size:13px}.c-chips i{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--tc);color:var(--tf)}
/* D */
.fr.fd{background:#251E49;color:#fff}.d{padding:34px 38px;display:flex;flex-direction:column;gap:20px;justify-content:center}.d small{color:rgba(255,255,255,.5);letter-spacing:.14em;font-size:12px}.d h3{font-size:30px}.d h3.big{font-size:46px}
.d-opts{display:flex;flex-direction:column}.d-o{display:flex;gap:16px;padding:15px 2px;border-top:1px solid rgba(255,255,255,.14);font-size:15px;color:rgba(255,255,255,.78)}.d-o:last-child{border-bottom:1px solid rgba(255,255,255,.14)}.d-o i{font-style:normal;color:rgba(255,255,255,.4);width:14px}.d-o.on{color:#fff;font-weight:600}.d-o.on i{color:#fff}.d-o.on::after{content:"→";margin-left:auto}
.d-study{display:flex;flex-direction:column}.d-s{display:flex;align-items:center;gap:12px;padding:13px 0;border-top:1px solid rgba(255,255,255,.14)}.d-s i svg{display:none}.d-s i{width:9px;height:9px;border-radius:50%;background:var(--tc);font-size:0;overflow:hidden}.d-s b{flex:1;font-weight:500}.d-s .lk a{background:rgba(255,255,255,.1);color:#fff}
/* E */
.fr.fe{background:#fff}.e{padding:32px 34px;display:flex;flex-direction:column;gap:24px;justify-content:center}.e-seg{display:flex;gap:4px}.seg{flex:1;height:6px;border-radius:9px;background:#ece8f7}.seg.done{background:#251E49}.seg.cur{background:linear-gradient(90deg,#7438E3,#FF8AF3)}
.e-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.e-o{display:flex;gap:10px;align-items:center;padding:14px 16px;border-radius:99px;border:1.5px solid #e6e1f4;font-weight:500;font-size:13.5px}.e-o i{font:700 11px Inter;font-style:normal;color:#8a84a8}.e-o.on{border-color:#251E49;background:#251E49;color:#fff}.e-o.on i{color:#fff}
.e-res{align-items:center;text-align:center}.e-scale{display:flex;gap:6px;align-items:center}.e-scale i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#F0EBFC;font:600 12px Inter;font-style:normal;color:#8a84a8}.e-scale i.on{width:48px;height:48px;background:#251E49;color:#fff;font-size:16px}
.e-ico{display:flex;gap:12px}.e-ico a{display:grid;place-items:center;width:52px;height:52px;border-radius:18px;background:var(--tc);color:var(--tf)}
'''
html=f'<!doctype html><meta charset=utf-8><title>Quiz: 5 layouts</title><style>{CSS}</style><h1>Self-assessment: 5 layouts</h1><p class=sub>Esquerda: pergunta. Direita: resultado. Cores só da marca; ferramentas coloridas só em "onde estudar".</p>'
for k,n,d,q,r in V:
    html+=f'<section class=opt><h2>{k} · {n}</h2><p>{d}</p><div class=pair><div class="fr f{k.lower()}">{q}</div><div class="fr f{k.lower()}">{r}</div></div></section>'
open('quiz-options.html','w').write(html)
