from _common import *
css = '''
body{background:#251E49;color:#fff;min-height:100vh;
 background-image:radial-gradient(1100px 600px at 92% -10%,rgba(116,56,227,.7),transparent 62%),radial-gradient(800px 520px at -6% 70%,rgba(255,138,243,.16),transparent 60%),radial-gradient(700px 400px at 50% 120%,rgba(255,217,114,.14),transparent 60%),radial-gradient(rgba(255,255,255,.12) 1px,transparent 1.4px);
 background-size:auto,auto,auto,28px 28px;background-attachment:fixed}
.wrap{max-width:1280px;margin:0 auto;padding:0 36px}
.nav{display:flex;align-items:center;justify-content:space-between;padding:24px 0}.nav img{height:30px}
.menu{display:flex;gap:4px;padding:5px;border-radius:99px;background:rgba(255,255,255,.08);backdrop-filter:blur(10px)}.menu a{padding:9px 20px;border-radius:99px;font-size:14px;font-weight:600;color:#CBC2E8}.menu a.on{background:#fff;color:var(--ink)}
.right{display:flex;gap:10px;align-items:center}.glass{display:inline-flex;gap:8px;align-items:center;padding:9px 15px;border-radius:99px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.12);font-size:13px;font-weight:600}.glass .ic{color:var(--yellow)}
.av{width:40px;height:40px;border-radius:50%;background:var(--grad);display:grid;place-items:center;color:var(--ink);font-weight:700;font-size:14px}
.who{display:flex;gap:10px;align-items:center}.who b{display:block;font-size:13px}.who span{font-size:11.5px;color:#CBC2E8}
.hero{display:grid;grid-template-columns:1.05fr 1fr;gap:40px;align-items:center;padding:34px 0 18px}
.hero small{font:600 13px var(--font);letter-spacing:.09em;color:var(--yellow);text-transform:uppercase}
.hero h1{font-size:58px;line-height:1.02;margin:14px 0 16px;letter-spacing:-.025em}.hero h1 em{font-style:normal;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero p{color:#CBC2E8;font-size:17px;line-height:1.6;max-width:30em}
.cta{display:inline-flex;gap:10px;align-items:center;padding:16px 28px;border-radius:99px;background:var(--yellow);color:var(--ink);font-weight:700;font-size:16px;margin-top:26px;box-shadow:0 10px 36px rgba(255,217,114,.35)}
.seg{display:flex;gap:6px;margin-top:30px;max-width:460px}.seg i{flex:1;height:8px;border-radius:99px;background:rgba(255,255,255,.16)}.seg i.d{background:var(--yellow)}.seg i.c{background:linear-gradient(90deg,var(--yellow) 40%,rgba(255,255,255,.16) 40%)}
.segl{display:flex;justify-content:space-between;max-width:460px;margin-top:10px;font-size:13px;color:#CBC2E8}
/* notched brand card */
.spot{position:relative;height:430px;border-radius:44px 44px 44px 130px;padding:34px;overflow:hidden;color:var(--ink);
 background:radial-gradient(420px 300px at 85% 0,rgba(255,217,114,.95),transparent 62%),radial-gradient(380px 300px at 0 100%,rgba(255,138,243,.9),transparent 62%),radial-gradient(420px 300px at 100% 100%,rgba(166,119,252,.95),transparent 60%),#F3B7E4;box-shadow:0 40px 80px rgba(0,0,0,.4)}
.spot .num{position:absolute;right:26px;top:-18px;font:700 230px/1 var(--disp);color:rgba(255,255,255,.4);letter-spacing:-.05em}
.spot .tg{display:inline-flex;gap:6px;align-items:center;padding:6px 13px;border-radius:99px;background:rgba(37,30,73,.88);color:#fff;font-size:12.5px;font-weight:700;position:relative}
.spot h2{position:relative;font-size:34px;line-height:1.1;margin-top:150px;max-width:11em}
.spot .row{position:relative;display:flex;gap:12px;align-items:center;margin-top:20px}.spot .go{width:58px;height:58px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:22px}
.spot .row span{font-weight:600;font-size:14px}
.sec{margin-top:34px}.sec h3{font-size:22px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:baseline}.sec h3 small{font:500 13px var(--font);color:#CBC2E8}
.cards{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
.lc{position:relative;border-radius:28px;padding:20px;height:280px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;color:var(--ink)}
.lc .big{font:700 84px/1 var(--disp);letter-spacing:-.04em;opacity:.95}.lc b{display:block;font:600 18px/1.2 var(--disp);margin-bottom:8px}.lc small{font-size:12.5px;font-weight:600;opacity:.8;display:flex;justify-content:space-between}
.lc .bd{position:absolute;right:16px;top:16px;width:34px;height:34px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:16px}
.lc:after{content:"";position:absolute;right:-40px;bottom:30px;width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,.28)}
.lc.c1{background:var(--crm);color:#fff}.lc.c2{background:var(--ai)}.lc.c3{background:var(--tasks);transform:translateY(-10px);box-shadow:0 0 0 3px #fff,0 24px 50px rgba(238,94,160,.5)}
.lc.c4{background:var(--collab)}.lc.c5{background:var(--hr)}
.lc.lk{background:rgba(255,255,255,.06);border:1.5px dashed rgba(255,255,255,.22);color:rgba(255,255,255,.55)}.lc.lk:after{background:rgba(255,255,255,.06)}.lc.lk .bd{background:rgba(255,255,255,.16)}.lc.lk .big{opacity:.5}
.two{display:grid;grid-template-columns:1fr 1.4fr;gap:20px}
.panel{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:30px;padding:26px;backdrop-filter:blur(8px)}
.badges{display:flex;gap:18px}.badge{text-align:center;font-size:12.5px;color:#CBC2E8;width:84px}.badge i{width:72px;height:72px;border-radius:24px 24px 24px 8px;display:grid;place-items:center;margin:0 auto 10px;font-size:30px;font-style:normal}
.badge.on i{background:var(--grad);color:var(--ink)}.badge.off i{background:rgba(255,255,255,.08);border:1.5px dashed rgba(255,255,255,.25);color:rgba(255,255,255,.4)}.badge b{color:#fff;display:block;font-size:13px}
.tl{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;position:relative}.st{padding:16px;border-radius:20px;background:rgba(255,255,255,.07)}.st.now{background:#fff;color:var(--ink)}.st small{font:700 11.5px var(--font);letter-spacing:.07em;text-transform:uppercase;color:var(--yellow)}.st.now small{color:var(--violet)}.st b{display:block;font:600 16px var(--disp);margin:6px 0}.st p{font-size:13px;line-height:1.5;color:#CBC2E8}.st.now p{color:rgba(37,30,73,.75)}
.foot{height:100px}
/* lesson */
.lh{border-radius:0 0 56px 56px;padding:22px 0 54px;color:var(--ink);position:relative;overflow:hidden;background:radial-gradient(500px 360px at 90% 0,rgba(255,217,114,.95),transparent 62%),radial-gradient(500px 360px at 20% 120%,rgba(255,138,243,.9),transparent 62%),#EE5EA0}
.lh .nav{color:#fff}.lh .nav>img{background:#251E49;padding:9px 18px;border-radius:14px;height:48px;box-sizing:border-box}.lh .who span{color:rgba(37,30,73,.8)}.lh .who b{color:#251E49}.lh .menu{background:rgba(37,30,73,.18)}.lh .menu a{color:#fff}.lh .menu a.on{color:var(--ink)}.lh .glass{background:rgba(37,30,73,.88);border-color:transparent;color:#fff}
.lh .row{display:grid;grid-template-columns:1fr auto;gap:30px;align-items:end;margin-top:20px}
.lh h1{font-size:46px;line-height:1.05;max-width:13em;letter-spacing:-.02em}.lh p{margin-top:12px;font-size:17px;line-height:1.55;max-width:34em;color:rgba(37,30,73,.85)}
.lh .big{font:700 190px/.8 var(--disp);color:rgba(255,255,255,.55);letter-spacing:-.05em}
.lh .seg{margin-top:26px}.lh .seg i{background:rgba(37,30,73,.2)}.lh .seg i.d{background:var(--ink)}.lh .seg i.c{background:linear-gradient(90deg,var(--ink) 45%,rgba(37,30,73,.2) 45%)}
.body{display:grid;grid-template-columns:1fr 380px;gap:24px;margin-top:-26px;position:relative;align-items:start}
.gc{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:30px;padding:30px;margin-bottom:18px;backdrop-filter:blur(10px)}
.gc h3{font-size:23px;margin-bottom:10px}.gc p{line-height:1.7;color:#E0D9F5}
.fl{display:flex;gap:12px;align-items:center;margin-top:20px}.fl div{flex:1;padding:18px;border-radius:22px;background:rgba(255,255,255,.08);text-align:center;font-size:14px;color:#CBC2E8}.fl div b{display:block;color:#fff;font:600 17px var(--disp)}.fl .y{background:var(--yellow);color:var(--ink)}.fl .y b{color:var(--ink)}.fl svg{width:30px;color:var(--pink);flex:none}
.nt{margin-top:18px;padding:16px 18px;border-radius:20px;background:rgba(255,217,114,.12);border:1px solid rgba(255,217,114,.35);display:flex;gap:12px;line-height:1.55;font-size:14px;color:#FFF2CD}.nt b{display:block;color:var(--yellow)}
.dock{position:sticky;top:20px;border-radius:32px;padding:26px;background:#fff;color:var(--ink);box-shadow:0 30px 70px rgba(0,0,0,.4)}
.dock small{font:700 12px var(--font);letter-spacing:.07em;text-transform:uppercase;color:var(--violet)}
.dots{display:flex;gap:6px;margin:12px 0 18px}.dots i{flex:1;height:6px;border-radius:99px;background:#E6DFF6}.dots i.d{background:var(--violet)}.dots i.r{background:#EE5EA0}.dots i.c{background:linear-gradient(90deg,var(--violet) 50%,#E6DFF6 50%)}
.dock h4{font:600 22px/1.25 var(--disp)}
.big2{display:flex;gap:10px;margin-top:20px}.big2 button{flex:1;padding:15px;border-radius:99px;font-weight:700;font-size:14.5px}.big2 .y{background:var(--violet);color:#fff}.big2 .n{background:#fff;border:2px solid #C2307A;color:#C2307A}
.ex{margin-top:18px;padding:16px;border-radius:20px;background:var(--lav);font-size:13.5px;line-height:1.6}.ex b{display:flex;gap:8px;align-items:center;color:var(--violet);margin-bottom:6px}
.xp{margin-top:18px;padding-top:16px;border-top:1px solid rgba(37,30,73,.1);display:flex;justify-content:space-between;font-size:13px;color:rgba(37,30,73,.65)}.xp b{color:var(--ink)}
'''
nav = lambda on: f'''<div class="nav"><img src="../public/assets/brand/logo-horizontal-gradient-white.svg" alt="alaio"><div class="menu"><a class="{'on' if on==0 else ''}">Home</a><a class="{'on' if on==1 else ''}">Lessons</a><a>Resources</a><a>Team</a></div>
<div class="right"><span class="glass">{ic("bolt")} 200 XP</span><span class="glass">{ic("globe")} EN</span><div class="who"><div class="av">AS</div><div><b>Ana Souza</b><span>Nova Digital · Bronze</span></div></div></div></div>'''
home = f'''<div class="wrap">{nav(0)}
<section class="hero"><div><small>Alaio Fast Start</small><h1>Your path to the <em>20% partner discount</em></h1><p>Five short lessons to set you up, unlock your discount and close your first sale. Two done, three to go.</p>
<a class="cta">{ic("play")} Continue lesson 3</a>
<div class="seg"><i class="d"></i><i class="d"></i><i class="c"></i><i></i><i></i></div><div class="segl"><span>2 of 5 lessons</span><span>~35 min left</span></div></div>
<div class="spot"><span class="tg">{ic("clock")} 13 min · +100 XP</span><div class="num">03</div><h2>How you earn and the rules of the game</h2><div class="row"><div class="go">{ic("arrow")}</div><span>Resume where you left off</span></div></div></section>
<section class="sec"><h3>Lessons <small>Each one unlocks after the previous</small></h3><div class="cards">
<div class="lc c1"><span class="bd">{ic("check")}</span><div class="big">01</div><div><b>Welcome to Alaio</b><small><span>12 min</span><span>Completed</span></small></div></div>
<div class="lc c2"><span class="bd">{ic("check")}</span><div class="big">02</div><div><b>What you sell</b><small><span>11 min</span><span>Completed</span></small></div></div>
<div class="lc c3"><div class="big">03</div><div><b>How you earn</b><small><span>13 min</span><span>In progress</span></small></div></div>
<div class="lc c4 lk"><span class="bd">{ic("lock")}</span><div class="big">04</div><div><b>Selling in practice</b><small><span>13 min</span><span>Locked</span></small></div></div>
<div class="lc c5 lk"><span class="bd">{ic("lock")}</span><div class="big">05</div><div><b>Your first steps</b><small><span>9 min</span><span>Locked</span></small></div></div></div></section>
<section class="sec two"><div class="panel"><h3 style="margin-bottom:20px">Badges <small>2 of 4</small></h3><div class="badges"><div class="badge on"><i>{ic("flag")}</i><b>Onboard</b>Lesson 1</div><div class="badge on"><i>{ic("spark")}</i><b>Pitch ready</b>Lesson 2</div><div class="badge off"><i>{ic("lock")}</i><b>Rule keeper</b>Lesson 3</div><div class="badge off"><i>{ic("lock")}</i><b>Closer</b>Lesson 4</div></div></div>
<div class="panel"><h3 style="margin-bottom:16px">Your first 90 days</h3><div class="tl"><div class="st now"><small>Days 1–30</small><b>Fast Start</b><p>Activation and first steps. 20% discount when you finish.</p></div><div class="st"><small>Days 31–60</small><b>Partner Growth</b><p>Sales, Marketing, Success and Service.</p></div><div class="st"><small>Days 61–90</small><b>Ongoing practice</b><p>Scorecard, stories, templates and playbooks.</p></div></div></div></section><div class="foot"></div></div>'''
lesson = f'''<div class="lh"><div class="wrap">{nav(1)}<div class="row"><div><span class="glass" style="margin-bottom:14px">Lesson 3 of 5 · 13 min</span><h1>How you earn and the rules of the game</h1><p>Make the business model clear, along with the rules that can cost you the partnership if broken.</p></div><div class="big">03</div></div>
<div class="seg"><i class="d"></i><i class="d"></i><i class="c"></i><i></i><i></i></div></div></div>
<div class="wrap"><div class="body"><div>
<div class="gc"><h3>The one-tier model</h3><p>There is no middle layer and no affiliate link. You buy directly from Alaio at your partner price, resell to the client at the official price, and keep the difference. Every service you sell is 100% yours.</p>
<div class="fl"><div><b>Alaio</b>Partner Store</div><svg viewBox="0 0 24 24"><use href="#i-arrow"/></svg><div class="y"><b>You</b>Margin + services</div><svg viewBox="0 0 24 24"><use href="#i-arrow"/></svg><div><b>Client</b>Official price</div></div>
<div class="nt"><span style="color:var(--yellow);font-size:20px">{ic("spark")}</span><div><b>Example</b>A plan listed at $1,000 a year. With a 20% discount you pay $800 and keep $200.</div></div></div>
<div class="gc"><h3>Where’s my discount?</h3><p>Your discount shows at checkout, not in the cart. If you still can’t see it, check that your company documents are verified in the Partner Store.</p></div>
<div class="gc"><h3>Key policies</h3><p>Always sell at the official price. Register every purchase to the end client’s account. There are no refunds. Never ask for a login or password.</p></div></div>
<aside class="dock"><small>Check your understanding</small><div class="dots"><i class="d"></i><i class="d"></i><i class="c"></i><i></i></div>
<h4>I know purchases must be registered to the end client’s account.</h4>
<div class="big2"><button class="y">Yes, I got it</button><button class="n">Not clear</button></div>
<div class="ex"><b>{ic("spark")} Alaio AI</b>Tap “Not clear” and I’ll explain it in simple words, using the FAQ and Helpdesk.</div>
<div class="xp"><span>Complete all 4 points</span><b>+100 XP</b></div></aside></div><div class="foot"></div></div>'''
open('option-c-spotlight.html','w').write(page('Option C · Spotlight', css, f'<div class="screen on" id="home">{home}</div><div class="screen" id="lesson">{lesson}</div>'))
print('ok')
