import re
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT='/tmp/claude-0/-home-user/4306f916-2d40-58c3-89fd-0a68df789ddc/scratchpad/fonts/gsf-600.ttf'
BRAND='../public/assets/brand/'
tt=TTFont(FONT); gs=tt.getGlyphSet(); order=tt.getGlyphOrder(); CAP=tt['OS/2'].sCapHeight
blob=hb.Blob.from_file_path(FONT); face=hb.Face(blob); font=hb.Font(face)

def outline(text, cap_h, x0, baseline):
    """Shaped (kerned) text -> single SVG path string, scaled so capital height = cap_h."""
    buf=hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font,buf,{'kern':True,'liga':False})
    sc=cap_h/CAP; x=0; parts=[]
    for info,pos in zip(buf.glyph_infos,buf.glyph_positions):
        pen=SVGPathPen(gs, ntos=lambda v: f'{v:.2f}')
        g=gs[order[info.codepoint]]
        g.draw(TransformPen(pen,(sc,0,0,-sc,x0+(x+pos.x_offset)*sc,baseline-pos.y_offset*sc)))
        parts.append(pen.getCommands()); x+=pos.x_advance
    return ' '.join(parts), x*sc

def load(fn):
    s=open(BRAND+fn).read()
    defs=re.search(r'<defs>.*?</defs>',s,re.S).group(0)
    paths=re.findall(r'<path[^>]*/>',s)
    return defs,paths
defs_d,paths_d=load('logo-horizontal-gradient-dark.svg')
defs_w,paths_w=load('logo-horizontal-gradient-white.svg')
assert len(paths_d)==8 and len(paths_w)==8

MARGIN=25            # protective zone = the dot of the sign (diameter ~25), as in the original 400x135 artboard
BASE=105.6           # wordmark baseline
ASC=80.64            # height of the 'l' ascender in the wordmark
GAP=34               # space between "alaio" and the second word

def svg(w,defs,paths,text_path,fill,label,extra=''):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w:.0f}" height="135" viewBox="0 0 {w:.2f} 135" fill="none" role="img" aria-label="{label}">
<title>{label}</title>
{defs}
{chr(10).join(paths)}
<path fill="{fill}" d="{text_path}"/>{extra}
</svg>'''

# 1) horizontal lockup: full "alaio" logo + "Fast Start"
x0=374.75+GAP
tp,adv=outline('Fast Start',ASC,x0,BASE)
W=x0+adv+MARGIN
open('logo/alaio-fast-start-horizontal-light.svg','w').write(svg(W,defs_d,paths_d,tp,'#7438E3','alaio Fast Start'))
open('logo/alaio-fast-start-horizontal-dark.svg','w').write(svg(W,defs_w,paths_w,tp,'#A677FC','alaio Fast Start'))

# 2) short lockup: sign + "Fast Start" (no "alaio" wordmark), text centred on the sign
mark_l=paths_d[:2]; mark_w=paths_w[:2]
cap=58; cx=109.9+30; base=67.5+cap/2
tp2,adv2=outline('Fast Start',cap,cx,base)
W2=cx+adv2+MARGIN
open('logo/alaio-fast-start-short-light.svg','w').write(svg(W2,defs_d,mark_l,tp2,'#251E49','Fast Start by alaio'))
open('logo/alaio-fast-start-short-dark.svg','w').write(svg(W2,defs_w,mark_w,tp2,'#FFFFFF','Fast Start by alaio'))
print('widths',round(W),round(W2))
