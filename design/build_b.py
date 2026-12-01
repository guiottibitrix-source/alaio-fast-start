from _common import *
css = '''
body{background:#F4F4F4}.screen.on{display:flex;min-height:100vh}
.side{width:296px;flex:none;background:var(--ink);color:#fff;padding:26px 20px;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;
 background-image:radial-gradient(circle at 100% 0,rgba(116,56,227,.55),transparent 55%),radial-gradient(circle at 0 100%,rgba(255,138,243,.18),transparent 50%)}
.side img{height:28px;margin:0 8px 26px;align-self:flex-start}
.course{padding:16px;border-radius:20px;background:rgba(255,255,255,.07);margin-bottom:20px}
.course small{color:#CBC2E8;font-size:12px}.course b{display:block;font:600 17px var(--disp);margin:4px 0 12px}
.pbar{height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}.pbar i{display:block;height:100%;width:33%;background:var(--grad);border-radius:99px}
.course .meta{display:flex;justify-content:space-between;margin-top:8px;font-size:12px;color:#CBC2E8}
.nav h6{font:600 11px var(--font);letter-spacing:.09em;text-transform:uppercase;color:#9C93C2;margin:6px 10px 8px}
.nav a{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;font-size:14px;color:#E6E0F7;margin-bottom:2px}
.nav a .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;flex:none;background:rgba(255,255,255,.12)}
.nav a.done .n{background:var(--yellow);color:var(--ink)}.nav a.cur{background:rgba(255,255,255,.12);color:#fff;font-weight:600}.nav a.cur .n{background:#fff;color:var(--violet)}
.nav a.lock{color:#9C93C2}.nav a.lock .n{background:transparent;border:1.5px dashed rgba(255,255,255,.3)}
.nav a em{margin-left:auto;font-style:normal;font-size:11.5px;color:#9C93C2}
.sp{flex:1}
.usr{display:flex;gap:12px;align-items:center;padding:12px;border-radius:18px;background:rgba(255,255,255,.07)}.usr .av{width:40px;height:40px;border-radius:50%;background:var(--grad);display:grid;place-items:center;color:var(--ink);font-weight:700}
.usr b{font-size:13.5px;display:block}.usr span{font-size:12px;color:#CBC2E8}
.main{flex:1;min-width:0;padding:22px 34px 90px}
.top{display:flex;align-items:center;gap:14px;margin-bottom:22px}
.search{flex:1;display:flex;gap:10px;align-items:center;background:#fff;border-radius:99px;padding:12px 18px;color:rgba(37,30,73,.5);font-size:14px;border:1px solid rgba(37,30,73,.07)}
.pill{display:inline-flex;gap:7px;align-items:center;padding:10px 16px;border-radius:99px;background:#fff;font-size:13px;font-weight:600;border:1px solid rgba(37,30,73,.07)}.pill .ic{color:var(--violet)}
.pill.th{width:42px;justify-content:center;padding:10px}
.hero{border-radius:30px;padding:34px 36px;color:#fff;position:relative;overflow:hidden;display:flex;justify-content:space-between;align-items:flex-end;
 background:radial-gradient(520px 320px at 85% 10%,rgba(255,217,114,.9),transparent 60%),radial-gradient(520px 360px at 55% 110%,rgba(255,138,243,.85),transparent 60%),linear-gradient(120deg,#7438E3,#A677FC)}
.hero small{font:600 12px var(--font);letter-spacing:.08em;text-transform:uppercase;opacity:.9}
.hero h1{font-size:34px;line-height:1.15;max-width:15em;margin:10px 0 16px}
.hero .btn{display:inline-flex;gap:10px;align-items:center;padding:14px 24px;border-radius:99px;background:var(--ink);color:#fff;font-weight:600}
.hero .side2{position:relative;z-index:1;text-align:right}.hero .side2 b{font:600 52px var(--disp);display:block;line-height:1}.hero .side2 span{font-size:13px;opacity:.95}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:18px 0}
.tile{background:#fff;border-radius:22px;padding:18px 20px;display:flex;gap:14px;align-items:center;border:1px solid rgba(37,30,73,.06)}
.tile i{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-size:20px;flex:none}
.tile b{font:600 22px var(--disp);display:block}.tile span{font-size:12.5px;color:rgba(37,30,73,.62)}
.cols{display:grid;grid-template-columns:1.7fr 1fr;gap:18px}
.panel{background:#fff;border-radius:26px;padding:24px;border:1px solid rgba(37,30,73,.06)}
.panel h3{font-size:18px;margin-bottom:6px}.panel .sub{font-size:13px;color:rgba(37,30,73,.6);margin-bottom:12px}
.tr{display:grid;grid-template-columns:44px 1fr 90px 90px 110px;gap:14px;align-items:center;padding:14px 8px;border-top:1px solid rgba(37,30,73,.07);font-size:14px}
.tr.hd{border:0;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:rgba(37,30,73,.5);font-weight:600;padding-bottom:6px}
.tr .n{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;font:700 16px var(--disp)}
.tr b{display:block;font-weight:600}.tr small{color:rgba(37,30,73,.55);font-size:12.5px}
.st{padding:5px 11px;border-radius:99px;font-size:12px;font-weight:700;text-align:center}.st.d{background:var(--lav);color:var(--violet)}.st.p{background:#FDE6F1;color:#B8286F}.st.l{background:var(--cloud);color:rgba(37,30,73,.55)}
.tr.lk{opacity:.62}
.chat .msg{padding:12px 14px;border-radius:16px;font-size:13.5px;line-height:1.5;margin-bottom:10px;max-width:92%}
.chat .me2{background:var(--ink);color:#fff;margin-left:auto;border-bottom-right-radius:4px}.chat .ai{background:var(--lav);border-bottom-left-radius:4px}
.chat .in{display:flex;gap:8px;align-items:center;border:1.5px solid rgba(37,30,73,.12);border-radius:99px;padding:6px 6px 6px 16px;font-size:13px;color:rgba(37,30,73,.5);margin-top:8px}.chat .in span{flex:1}.chat .in b{width:34px;height:34px;border-radius:50%;background:var(--violet);color:#fff;display:grid;place-items:center}
.mgr{display:flex;gap:12px;align-items:center;margin-top:18px;padding-top:16px;border-top:1px solid rgba(37,30,73,.08);font-size:13.5px}.mgr .av{width:44px;height:44px;border-radius:50%;background:var(--yellow);display:grid;place-items:center;font-weight:700}
/* lesson */
.crumb{display:flex;gap:8px;align-items:center;font-size:13px;color:rgba(37,30,73,.6);margin-bottom:14px}.crumb b{color:var(--ink)}
.l3{display:grid;grid-template-columns:1fr 340px;gap:22px;align-items:start}
.head{border-radius:28px;padding:30px 32px;background:var(--ink);color:#fff;position:relative;overflow:hidden;
 background-image:radial-gradient(circle at 92% 20%,rgba(238,94,160,.65),transparent 38%),radial-gradient(circle at 76% 110%,rgba(255,217,114,.55),transparent 36%)}
.head .tg{display:inline-flex;padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.14);font-size:12px;font-weight:700}
.head h1{font-size:32px;line-height:1.15;margin:12px 0 8px;max-width:16em}.head p{color:#E0D9F5;max-width:36em;line-height:1.55}
.art{background:#fff;border-radius:26px;padding:28px 30px;margin-top:16px;border:1px solid rgba(37,30,73,.06)}
.art h3{font-size:21px;margin-bottom:10px}.art p{line-height:1.7;color:rgba(37,30,73,.82)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}.two div{padding:18px;border-radius:20px;background:var(--cloud)}.two b{font:600 15px var(--disp);display:block;margin-bottom:6px}.two ul{padding-left:18px;font-size:14px;line-height:1.7;color:rgba(37,30,73,.8)}
.two .p{background:var(--lav)}
.rail{position:sticky;top:22px;display:flex;flex-direction:column;gap:14px}
.ck{background:#fff;border-radius:26px;padding:22px;border:1px solid rgba(37,30,73,.06)}
.ck h3{font-size:17px;display:flex;justify-content:space-between}.ck h3 span{font:600 12px var(--font);color:var(--violet);background:var(--lav);padding:4px 10px;border-radius:99px}
.ci{display:flex;gap:12px;padding:12px 0;border-top:1px solid rgba(37,30,73,.07);font-size:13.5px;line-height:1.45}.ci:first-of-type{margin-top:12px}
.ci .b{width:24px;height:24px;border-radius:8px;flex:none;display:grid;place-items:center;font-size:13px;margin-top:1px}
.ci .ok{background:var(--violet);color:#fff}.ci .rv{background:#FDE6F1;color:#B8286F}.ci .td{border:2px solid rgba(37,30,73,.2)}
.acts{display:flex;gap:6px;margin-top:8px}.acts button{padding:7px 12px;border-radius:99px;font-size:12px;font-weight:700;background:var(--lav);color:var(--violet)}.acts button.n{background:#fff;border:1.5px solid #C2307A;color:#C2307A}
.aiex{background:var(--ink);color:#fff;border-radius:26px;padding:20px}.aiex b{display:flex;gap:8px;align-items:center;font:600 15px var(--disp);margin-bottom:8px;color:var(--yellow)}.aiex p{font-size:13.5px;line-height:1.6;color:#E0D9F5}
.fin{display:block;text-align:center;padding:15px;border-radius:99px;background:var(--violet);color:#fff;font-weight:700;margin-top:14px}
'''
side = f'''<aside class="side"><img src="../public/assets/brand/logo-horizontal-gradient-white.svg" alt="alaio">
<div class="course"><small>Course 1</small><b>Fast Start</b><div class="pbar"><i></i></div><div class="meta"><span>2 of 5 lessons</span><span>200 XP</span></div></div>
<nav class="nav"><h6>Lessons</h6>
<a class="done"><span class="n">{ic("check")}</span>Welcome<em>12 min</em></a>
<a class="done"><span class="n">{ic("check")}</span>What you sell<em>11 min</em></a>
<a class="cur"><span class="n">3</span>How you earn<em>13 min</em></a>
<a class="lock"><span class="n">{ic("lock")}</span>Selling in practice<em>13 min</em></a>
<a class="lock"><span class="n">{ic("lock")}</span>First steps<em>9 min</em></a>
<a class="lock"><span class="n">{ic("trophy")}</span>Final review<em>2 min</em></a>
<h6 style="margin-top:18px">Next</h6><a class="lock"><span class="n">{ic("lock")}</span>Course 2 · Growth<em>soon</em></a></nav>
<div class="sp"></div><div class="usr"><div class="av">AS</div><div><b>Ana Souza</b><span>Nova Digital · Bronze</span></div></div></aside>'''
topbar = f'''<div class="top"><div class="search">{ic("spark")} Search lessons, rules, resources…</div><span class="pill">{ic("globe")} English</span><span class="pill th" title="Theme"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 010 16z" fill="currentColor"/></svg></span><span class="pill">{ic("bolt")} 200 XP</span></div>'''
rows = [('1','crm','#5869EE','#fff','Welcome to Alaio','The opportunity and our deal','12 min','d','Completed'),('2','ai','#A677FC','#251E49','What you sell','The product and its value','11 min','d','Completed'),('3','tasks','#EE5EA0','#251E49','How you earn','The rules of the game','13 min','p','In progress'),('4','collab','#FF7073','#251E49','Selling in practice','Partner Store, licenses, leads','13 min','l','Locked'),('5','hr','#FF9900','#251E49','Your first steps','Week one and first 90 days','9 min','l','Locked')]
trs=''.join(f'<div class="tr{" lk" if r[7]=="l" else ""}"><span class="n" style="background:{r[2]};color:{r[3]}">{r[0]}</span><div><b>{r[4]}</b><small>{r[5]}</small></div><span>{ic("clock")} {r[6]}</span><span>+100 XP</span><span class="st {r[7]}">{r[8]}</span></div>' for r in rows)
home = f'''{side}<main class="main">{topbar}
<div class="hero"><div><small>Continue where you left off</small><h1>How you earn and the rules of the game</h1><a class="btn">{ic("play")} Resume lesson 3</a></div><div class="side2"><b>33%</b><span>of Fast Start completed</span></div></div>
<div class="tiles"><div class="tile"><i style="background:#E8EBFD;color:#5869EE">{ic("book")}</i><div><b>2 / 5</b><span>Lessons completed</span></div></div>
<div class="tile"><i style="background:var(--vanilla);color:#B07A00">{ic("bolt")}</i><div><b>200</b><span>XP earned</span></div></div>
<div class="tile"><i style="background:var(--lav);color:var(--violet)">{ic("clock")}</i><div><b>23 min</b><span>Time invested</span></div></div>
<div class="tile"><i style="background:#FDE6F1;color:#B8286F">{ic("trophy")}</i><div><b>20%</b><span>Discount when you finish</span></div></div></div>
<div class="cols"><div class="panel"><h3>Course outline</h3><div class="sub">Five lessons and a final review. Each one unlocks after the previous.</div>
<div class="tr hd"><span></span><span>Lesson</span><span>Time</span><span>Reward</span><span>Status</span></div>{trs}</div>
<div class="panel chat"><h3>Ask Alaio AI</h3><div class="sub">Connected to the FAQ and Helpdesk</div>
<div class="msg me2">Why can’t my client buy directly?</div><div class="msg ai">A client who buys directly earns you no commission. Link them to your Partner ID so every purchase and renewal counts for you.</div><div class="in"><span>Type your question…</span><b>{ic("arrow")}</b></div>
<div class="mgr"><div class="av">G</div><div><b>Gustavo G.</b><br><span style="color:rgba(37,30,73,.6)">Your onboarding manager</span></div></div></div></div></main>'''
lesson = f'''{side}<main class="main">{topbar}
<div class="crumb">Fast Start <span>›</span> <b>Lesson 3 of 5</b></div>
<div class="l3"><div><div class="head"><span class="tg">13 min · +100 XP</span><h1>How you earn and the rules of the game</h1><p>Make the business model clear, along with the rules that can cost you the partnership if broken.</p></div>
<div class="art"><h3>The one-tier model</h3><p>There is no middle layer and no affiliate link. You buy directly from Alaio at your partner price, resell to the client at the official price, and keep the difference. Every service you sell is 100% yours.</p>
<div class="two"><div><b>What Alaio brings</b><ul><li>The platform and product updates</li><li>Partner Store with your discount</li><li>Leads and enablement</li></ul></div><div class="p"><b>What you bring</b><ul><li>Implementation and services</li><li>Client relationship</li><li>Renewals and growth</li></ul></div></div></div>
<div class="art"><h3>Where’s my discount?</h3><p>Your discount shows at checkout, not in the cart. If you still can’t see it, check that your company documents are verified in the Partner Store.</p></div></div>
<aside class="rail"><div class="ck"><h3>Check your understanding <span>2/4</span></h3>
<div class="ci"><span class="b ok">{ic("check")}</span>I’m aware I can’t sell below the official price.</div>
<div class="ci"><span class="b ok">{ic("check")}</span>The discount shows at checkout, not in the cart.</div>
<div class="ci"><span class="b rv">{ic("help")}</span><div>Purchases must be registered to the end client’s account.<div class="acts"><button>Now it’s clear</button><button class="n">Still not clear</button></div></div></div>
<div class="ci"><span class="b td"></span><div>I’m aware there are no refunds.<div class="acts"><button>Got it</button><button class="n">Not clear</button></div></div></div>
<a class="fin">Complete lesson · +100 XP</a></div>
<div class="aiex"><b>{ic("spark")} Alaio AI explains</b><p>Register every purchase in the client’s own account. That links the client to your Partner ID, so renewals come back to you instead of being lost.</p></div></aside></div></main>'''
open('option-b-workspace.html','w').write(page('Option B · Workspace', css, f'<div class="screen on" id="home" style="display:none">{home}</div><div class="screen" id="lesson">{lesson}</div>').replace('class="screen on" id="home" style="display:none"','class="screen on" id="home"'))
print('ok')
