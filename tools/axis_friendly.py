#!/usr/bin/env python3
"""Makes the Axis face friendlier: no frown, a smile, softer brow, round glasses. Works on the alpha (ink) channel of the cropped face."""
import math, sys
from PIL import Image, ImageDraw, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
K = 4                                           # supersampling
a = Image.open(src).getchannel('A').resize((256 * K, 256 * K), Image.LANCZOS)
d = ImageDraw.Draw(a)
P = lambda x, y: (x * K, y * K)
def erase(box): x0, y0, x1, y1 = box; d.rectangle([P(x0, y0), P(x1, y1)], fill=0)
def stroke(pts, w):                              # rounded marker stroke through points
    r = w * K / 2
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d.line([P(x0, y0), P(x1, y1)], fill=255, width=int(w * K))
    for x, y in pts: d.ellipse([x * K - r, y * K - r, x * K + r, y * K + r], fill=255)
def bez(p0, p1, p2, n=40): return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0], (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
def ring(cx, cy, rx, ry, w, a0=0, a1=360):
    stroke([(cx + rx * math.cos(math.radians(t)), cy + ry * math.sin(math.radians(t))) for t in range(a0, a1 + 1, 4)], w)

erase((90, 102, 139, 130))                       # angry brow
erase((97, 175, 131, 197))                       # frown
stroke(bez((97, 113), (113, 105), (133, 108)), 6.2)       # soft relaxed brow
stroke(bez((99, 180), (118, 201), (141, 181)), 5.2)       # smile
stroke([(141, 181), (144, 178)], 4)                       # smile corner
# round glasses: near lens, partial far lens, bridge and temple arm to the ear
ring(116, 143, 22, 24, 4.6)
ring(163, 141, 14, 19, 4.2, 20, 160)
stroke(bez((137, 133), (143, 128), (150, 131)), 4)
stroke(bez((94, 135), (72, 128), (50, 126)), 4.2)
a = a.filter(ImageFilter.GaussianBlur(1.1)).resize((256, 256), Image.LANCZOS)
out = Image.new('RGBA', (256, 256), (37, 30, 73, 255)); out.putalpha(a); out.save(dst)
