from _common import *
css = '''
body{background:#F7F5FC}
.wrap{max-width:1240px;margin:0 auto;padding:0 32px}
.bar{display:flex;align-items:center;justify-content:space-between;padding:22px 0}
.bar img{height:30px}
.chips{display:flex;gap:10px;align-items:center}
.chip{display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:99px;background:#fff;border:1px solid rgba(37,30,73,.1);font-size:13px;font-weight:600}
.chip .ic{color:var(--violet)}
.me{display:flex;align-items:center;gap:10px;padding:5px 14px 5px 5px;border-radius:99px;background:#fff;border:1px solid rgba(37,30,73,.1)}
.av{width:38px;height:38px;border-radius:50%;background:var(--grad);display:grid;place-items:center;color:var(--ink);font-weight:700;font-size:14px}
.me b{font-size:13px;display:block}.me span{font-size:11.5px;color:rgba(37,30,73,.62)}
.lvl{padding:4px 10px;border-radius:99px;background:var(--lav);color:var(--violet);font-size:12px;font-weight:700}
.hello{padding:14px 0 22px}.hello small{font:600 13px var(--font);color:var(--violet);letter-spacing:.02em}
.hello h1{font-size:40px;line-height:1.1;margin-top:6px}.hello p{margin-top:8px;color:rgba(37,30,73,.7);font-size:16px}
.journey{position:relative;height:340px;border-radius:32px;background:#fff;border:1px solid rgba(37,30,73,.08);box-shadow:0 20px 50px rgba(37,30,73,.07);overflow:hidden;
 background-image:radial-gradient(circle at 12% 18%,rgba(166,119,252,.13) 0 70px,transparent 71px),radial-gradient(circle at 88% 85%,rgba(255,217,114,.28) 0 90px,transparent 91px),radial-gradient(circle at 70% 12%,rgba(255,138,243,.14) 0 54px,transparent 55px)}
.journey svg.path{position:absolute;inset:0;width:100%;height:100%}
.node{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;border-radius:50%;width:62px;height:62px;font-weight:700;font-size:20px;box-shadow:0 10px 24px rgba(37,30,73,.16)}
.node .ic{font-size:26px}
.node.done.c1{background:var(--crm);color:#fff}.node.done.c2{background:var(--ai);color:var(--ink)}
.node.cur{width:92px;height:92px;background:var(--tasks);color:var(--ink);font-size:32px;box-shadow:0 0 0 10px rgba(238,94,160,.18),0 0 0 22px rgba(238,94,160,.09),0 16px 34px rgba(238,94,160,.4)}
.node.lock{background:#fff;color:rgba(37,30,73,.38);border:2px dashed rgba(37,30,73,.22);box-shadow:none}
.node.fin{background:#fff;border-color:rgba(255,200,0,.8)}
.lab{position:absolute;transform:translateX(-50%);text-align:center;font-size:12.5px;font-weight:600;width:130px;line-height:1.3}
.lab small{display:block;font-weight:500;color:rgba(37,30,73,.55);font-size:11.5px}
.lab.dim{color:rgba(37,30,73,.45)}
.start{position:absolute;left:28px;top:26px;display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600;color:rgba(37,30,73,.6)}
.grid{display:grid;grid-template-columns:1.55fr 1fr;gap:20px;margin-top:20px}
.card{background:#fff;border-radius:28px;padding:28px;border:1px solid rgba(37,30,73,.08);box-shadow:0 12px 34px rgba(37,30,73,.05)}
.cont{background:#FDE6F1;border:0;position:relative;overflow:hidden}
.cont:after{content:"";position:absolute;right:-60px;bottom:-70px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(238,94,160,.35),transparent 65%)}
.tag{display:inline-flex;gap:6px;align-items:center;padding:5px 12px;border-radius:99px;background:rgba(37,30,73,.08);font-size:12px;font-weight:700}
.cont h2{font-size:30px;line-height:1.15;margin:14px 0 10px;max-width:15em}.cont p{color:rgba(37,30,73,.75);max-width:34em;line-height:1.55}
.btn{display:inline-flex;gap:10px;align-items:center;padding:14px 24px;border-radius:99px;background:var(--ink);color:#fff;font-weight:600;font-size:15px;margin-top:22px;position:relative;z-index:1}
.btn.v{background:var(--violet)}
.ring{width:150px;height:150px;border-radius:50%;background:conic-gradient(var(--violet) 0 33%,#EDE6FB 0);display:grid;place-items:center;margin:6px auto 14px}
.ring div{width:112px;height:112px;border-radius:50%;background:#fff;display:grid;place-items:center;text-align:center}
.ring b{font:600 30px var(--disp)}.ring small{display:block;font-size:11px;color:rgba(37,30,73,.6)}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:10px}.stats div{background:var(--lav);border-radius:16px;padding:12px 14px}.stats b{font:600 20px var(--disp)}.stats span{display:block;font-size:12px;color:rgba(37,30,73,.62)}
.row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-top:20px}
.row3 h3{font-size:17px;margin-bottom:14px}
.li{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(37,30,73,.07);font-size:14px}.li:first-of-type{border:0}
.li i{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:rgba(37,30,73,.4);border:1.5px dashed rgba(37,30,73,.25);font-style:normal}
.li small{display:block;color:rgba(37,30,73,.55);font-size:12px}
.mgr{display:flex;gap:14px;align-items:center}.mgr .av{width:56px;height:56px;font-size:20px;background:var(--yellow)}
.ask{background:var(--ink);color:#fff;border:0}.ask p{color:#CBC2E8;font-size:14px;line-height:1.5;margin-bottom:14px}
.ask .in{display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.1);border-radius:99px;padding:6px 6px 6px 16px;font-size:13px;color:#CBC2E8}.ask .in span{flex:1}
.ask .in b{width:34px;height:34px;border-radius:50%;background:var(--grad);display:grid;place-items:center;color:var(--ink)}
.foot{height:90px}
/* lesson */
.steps{display:flex;align-items:center;gap:8px;padding:6px 0 22px}.steps i{flex:1;height:8px;border-radius:99px;background:#E6DFF6}.steps i.d{background:var(--violet)}.steps i.c{background:linear-gradient(90deg,var(--violet),var(--pink))}
.steps span{font-size:13px;font-weight:600;color:rgba(37,30,73,.7);white-space:nowrap}
.lay{display:grid;grid-template-columns:270px 1fr;gap:28px;align-items:start}
.toc{position:sticky;top:20px;background:#fff;border-radius:24px;padding:22px;border:1px solid rgba(37,30,73,.08)}
.toc h4{font:600 12px var(--font);letter-spacing:.08em;text-transform:uppercase;color:rgba(37,30,73,.55);margin-bottom:12px}
.toc a{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:12px;font-size:14px;font-weight:500}.toc a.on{background:var(--lav);color:var(--violet);font-weight:700}
.toc a i{width:8px;height:8px;border-radius:50%;background:#D9D1EE}.toc a.on i{background:var(--violet)}
.toc .res{margin-top:14px;padding-top:14px;border-top:1px solid rgba(37,30,73,.08);font-size:13px;color:rgba(37,30,73,.7);line-height:1.8}
.hero2{border-radius:28px;padding:34px;background:#FDE6F1;position:relative;overflow:hidden}
.hero2:after{content:"";position:absolute;right:-40px;top:-60px;width:260px;height:260px;border-radius:50%;background:rgba(238,94,160,.22)}.hero2:before{content:"";position:absolute;right:120px;bottom:-50px;width:130px;height:130px;border-radius:50%;background:rgba(255,217,114,.6)}
.hero2 h1{font-size:34px;line-height:1.15;max-width:16em;margin:12px 0 10px;position:relative;z-index:1}.hero2 p{max-width:36em;line-height:1.55;color:rgba(37,30,73,.75);position:relative;z-index:1}
.sec{margin-top:18px}.sec h3{font-size:20px;margin-bottom:10px}.sec p{line-height:1.65;color:rgba(37,30,73,.8);max-width:52em}
.flow{display:flex;align-items:center;gap:14px;margin:20px 0 6px}.flow div{flex:1;padding:18px;border-radius:20px;background:var(--cloud);text-align:center;font-size:14px}.flow div b{display:block;font:600 16px var(--disp)}.flow .me2{background:var(--lav);border:2px solid var(--violet)}.flow svg{width:34px;color:var(--violet);flex:none}
.call{margin-top:18px;padding:16px 18px;border-radius:18px;background:var(--vanilla);display:flex;gap:12px;font-size:14px;line-height:1.55}.call b{display:block}
.chk h3{display:flex;justify-content:space-between;align-items:center}
.pts{margin-top:8px}.pt{display:flex;gap:14px;align-items:center;padding:14px 0;border-top:1px solid rgba(37,30,73,.08)}
.pt .st{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex:none;font-size:14px}
.pt .st.ok{background:var(--violet);color:#fff}.pt .st.rv{background:#FDE6F1;color:#C2307A}.pt .st.td{border:2px dashed rgba(37,30,73,.25)}
.pt p{flex:1;font-size:15px;line-height:1.45}
.sm{padding:9px 16px;border-radius:99px;font-size:13px;font-weight:600;background:var(--lav);color:var(--violet)}.sm.no{background:#fff;border:1.5px solid #C2307A;color:#C2307A}
.exp{margin:0 0 14px 44px;padding:16px 18px;border-radius:18px;background:var(--lav);border:1px solid rgba(116,56,227,.25);font-size:14px;line-height:1.6}.exp b{display:flex;gap:8px;align-items:center;margin-bottom:6px;color:var(--violet)}
.dock{margin-top:22px;display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-radius:24px;background:var(--ink);color:#fff}.dock p{color:#CBC2E8;font-size:14px;margin-top:2px}
.dock .btn{margin:0;background:var(--yellow);color:var(--ink)}
'''
nodes = [(70,175,'done c1','chk','Welcome','12 min'),(215,95,'done c2','chk','What you sell','11 min'),(360,175,'cur','3','How you earn','13 min · now'),(505,95,'lock','lock','Selling in practice','13 min'),(650,175,'lock','lock','First steps','9 min'),(795,95,'lock','lock','Final review','2 min'),(940,175,'lock fin','trophy','Your 20%','unlocked')]
def node_html():
    out=''
    for (x,y,cls,icn,lab,sub) in nodes:
        inner = ic(icn) if icn in ('chk','lock','trophy') else icn
        inner = inner.replace('#i-chk','#i-check')
        out += f'<div class="node {cls}" style="left:{x/10}%;top:{y/340*100:.1f}%">{inner}</div>'
        ly = (y+ (62 if 'cur' in cls else 46))/340*100
        dim = ' dim' if 'lock' in cls else ''
        out += f'<div class="lab{dim}" style="left:{x/10}%;top:{ly:.1f}%">{lab}<small>{sub}</small></div>'
    return out
d = 'M70,175 C142,175 142,95 215,95 C287,95 287,175 360,175 C432,175 432,95 505,95 C577,95 577,175 650,175 C722,175 722,95 795,95 C867,95 867,175 940,175'
home = f'''
<div class="wrap"><div class="bar"><img src="../public/assets/brand/logo-horizontal-gradient-dark.svg" alt="alaio">
 <div class="chips"><span class="chip">{ic("bolt")} 200 / 600 XP</span><span class="chip">{ic("globe")} English</span>
 <div class="me"><div class="av">AS</div><div><b>Ana Souza</b><span>Nova Digital</span></div><span class="lvl">Bronze</span></div></div></div>
<div class="hello"><small>PARTNER FAST START</small><h1>Hi Ana, you’re 2 lessons away from your 20% discount.</h1><p>Finish the path below to unlock the partner discount and be ready for your first sale.</p></div>
<div class="journey">
 <svg class="path" viewBox="0 0 1000 340" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#7438E3"/><stop offset=".5" stop-color="#A677FC"/><stop offset="1" stop-color="#FF8AF3"/></linearGradient></defs>
 <path d="{d}" transform="translate(0,0)" fill="none" stroke="#EAE3F8" stroke-width="12" stroke-linecap="round" vector-effect="non-scaling-stroke" style="transform:scaleY(1)"/>
 <path d="{d}" pathLength="1" fill="none" stroke="url(#g)" stroke-width="12" stroke-linecap="round" stroke-dasharray=".4 1" vector-effect="non-scaling-stroke"/></svg>
 <div class="start">{ic("flag")} Start</div>{node_html()}
</div>
<div class="grid">
 <div class="card cont"><span class="tag">{ic("clock")} Lesson 3 of 5 · 13 min</span><h2>How you earn and the rules of the game</h2><p>Make the business model clear, along with the rules that can cost you the partnership if broken. This is the compliance lesson.</p><a class="btn">{ic("play")} Continue lesson</a></div>
 <div class="card"><div class="ring"><div><span><b>33%</b><small>of the course</small></span></div></div><div class="stats"><div><b>2/5</b><span>lessons done</span></div><div><b>+200</b><span>XP earned</span></div></div></div>
</div>
<div class="row3">
 <div class="card"><h3>Up next</h3><div class="li"><i>{ic("lock")}</i><div>Selling in practice<small>13 min · +100 XP</small></div></div><div class="li"><i>{ic("lock")}</i><div>Your first steps<small>9 min · +100 XP</small></div></div><div class="li"><i>{ic("lock")}</i><div>Final review<small>2 min · +100 XP</small></div></div></div>
 <div class="card"><h3>Your manager</h3><div class="mgr"><div class="av">G</div><div><b>Gustavo G.</b><div style="font-size:13px;color:rgba(37,30,73,.65);margin-top:2px">Onboarding Manager</div></div></div><p style="font-size:14px;line-height:1.6;color:rgba(37,30,73,.7);margin-top:14px">Guides you from day one to your first sale and answers your questions along the way.</p></div>
 <div class="card ask"><h3>Ask Alaio AI</h3><p>Questions about the program, the rules or this lesson? Ask here.</p><div class="in"><span>How do I register a purchase?</span><b>{ic("arrow")}</b></div></div>
</div><div class="foot"></div></div>'''
lesson = f'''
<div class="wrap"><div class="bar"><img src="../public/assets/brand/logo-horizontal-gradient-dark.svg" alt="alaio"><div class="chips"><span class="chip">{ic("bolt")} 200 / 600 XP</span><div class="me"><div class="av">AS</div><div><b>Ana Souza</b><span>Nova Digital</span></div></div></div></div>
<div class="steps"><span>Home</span><i class="d"></i><i class="d"></i><i class="c"></i><i></i><i></i><i></i><span>Lesson 3 of 5</span></div>
<div class="lay"><aside class="toc"><h4>In this lesson</h4><a class="on"><i></i>The one-tier model</a><a><i></i>Where’s my discount?</a><a><i></i>Key policies</a><a><i></i>After the sale</a><a><i></i>Check your understanding</a>
 <div class="res">{ic("book")} 6 links and resources<br>{ic("clock")} 13 min total</div></aside>
<main><div class="hero2"><span class="tag">Lesson 3 · 13 min</span><h1>How you earn and the rules of the game</h1><p>Make the business model clear, along with the rules that can cost you the partnership if broken.</p></div>
<div class="card sec"><h3>The one-tier model</h3><p>There is no middle layer and no affiliate link. You buy directly from Alaio at your partner price, resell to the client at the official price, and keep the difference. On top of that, every service you sell is 100% yours.</p>
<div class="flow"><div><b>Alaio</b>Partner Store</div><svg viewBox="0 0 24 24"><use href="#i-arrow"/></svg><div class="me2"><b>You</b>Margin + services</div><svg viewBox="0 0 24 24"><use href="#i-arrow"/></svg><div><b>Client</b>Official price</div></div>
<div class="call"><span style="color:var(--violet);font-size:20px">{ic("spark")}</span><div><b>Example</b>A plan listed at $1,000 a year. With a 20% discount you pay $800 and keep $200.</div></div></div>
<div class="card sec chk"><h3>Check your understanding <span class="tag">2 of 4 confirmed</span></h3><div class="pts">
 <div class="pt"><span class="st ok">{ic("check")}</span><p>I’m aware I can’t sell below the official price.</p></div>
 <div class="pt"><span class="st ok">{ic("check")}</span><p>I know the discount shows at checkout, not in the cart.</p></div>
 <div class="pt"><span class="st rv">{ic("help")}</span><p>I know purchases must be registered to the end client’s account.</p></div>
 <div class="exp"><b>{ic("spark")} Let’s clear this up</b>When a client buys, the purchase must be made in the client’s own Alaio account, never in yours. That’s how the client is linked to your Partner ID and how your renewals come back to you.<div style="margin-top:12px;display:flex;gap:8px"><button class="sm">Now it’s clear</button><button class="sm no">Still not clear</button></div></div>
 <div class="pt"><span class="st td"></span><p>I’m aware there are no refunds.</p><button class="sm">Got it</button><button class="sm no">Not clear</button></div></div>
 <div class="dock"><div><b class="disp" style="font-size:18px">Finish this lesson</b><p>Confirm every point to earn +100 XP</p></div><a class="btn">Complete lesson {ic("arrow")}</a></div></div>
</main></div><div class="foot"></div></div>'''
open('option-a-jornada.html','w').write(page('Option A · Journey', css, f'<div class="screen on" id="home">{home}</div><div class="screen" id="lesson">{lesson}</div>'))
print('ok')
