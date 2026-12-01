# Shared bits for the three layout proposals (static mockups, sample data only).
SPRITE = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></g></symbol>
<symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g></symbol>
<symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z M19 15l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="currentColor"/></symbol>
<symbol id="i-trophy" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M9 21h6M10 17h4"/></g></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5z"/><path d="M20 17v4H6.5A2.5 2.5 0 014 18.5"/></g></symbol>
<symbol id="i-home" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z"/></g></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/></g></symbol>
<symbol id="i-flag" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></g></symbol>
<symbol id="i-help" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1-1.5 2M12 17h.01"/></g></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></g></symbol>
</defs></svg>'''
HEAD = '''<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="../public/assets/fonts/inter.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@500;600&display=swap">'''
TOKENS = '''
:root{--ink:#251E49;--violet:#7438E3;--purple:#A677FC;--yellow:#FFD972;--pink:#FF8AF3;--lav:#F4EEFF;--vanilla:#FFF2CD;--cloud:#F4F4F4;
--crm:#5869EE;--ai:#A677FC;--tasks:#EE5EA0;--collab:#FF7073;--hr:#FF9900;--shop:#FFC800;
--grad:linear-gradient(90deg,#7438E3 0%,#A677FC 33%,#FF8AF3 66%,#FFD972 100%);
--font:'Inter',system-ui,sans-serif;--disp:'Google Sans Flex','Inter',system-ui,sans-serif}
*{box-sizing:border-box;margin:0}body{font-family:var(--font);color:var(--ink);-webkit-font-smoothing:antialiased}
.ic{width:1em;height:1em;display:inline-block;vertical-align:-.125em}h1,h2,h3,.disp{font-family:var(--disp);font-weight:600;letter-spacing:-.01em}
a{color:inherit;text-decoration:none}button{font:inherit;cursor:pointer;border:0}
.switch{position:fixed;z-index:100;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:4px;padding:4px;border-radius:99px;background:#251E49;box-shadow:0 8px 30px rgba(37,30,73,.35)}
.switch button{padding:9px 18px;border-radius:99px;background:transparent;color:#CBC2E8;font-weight:600;font-size:13px}
.switch button.on{background:#fff;color:#251E49}
.screen{display:none}.screen.on{display:block}
'''
SWITCH_JS = '''<script>
document.querySelectorAll('.switch button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.switch button,.screen').forEach(e=>e.classList.remove('on'));b.classList.add('on');document.getElementById(b.dataset.s).classList.add('on');scrollTo(0,0)});
if(location.hash==='#lesson')document.querySelector('[data-s=lesson]').click();
</script>'''
def page(title, css, body):
    return f'<!doctype html><html lang="en"><head>{HEAD}<title>{title}</title><style>{TOKENS}{css}</style></head><body>{SPRITE}{body}<div class="switch"><button class="on" data-s="home">Home</button><button data-s="lesson">Lesson</button></div>{SWITCH_JS}</body></html>'
def ic(n): return f'<svg class="ic"><use href="#i-{n}"/></svg>'
