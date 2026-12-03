import re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from text_en import EN
from text_pt import PT
from text_de import DE
from text_es import ES
from text_pl import PL

def shape(x, path=''):
    out = []
    if isinstance(x, dict):
        for k in sorted(x):
            out += shape(x[k], f'{path}.{k}')
    elif isinstance(x, list):
        out.append(f'{path}[{len(x)}]')
        for i, v in enumerate(x):
            out += shape(v, f'{path}[{i}]')
    else:
        out.append(path)
    return out

def strings(x):
    if isinstance(x, dict):
        for v in x.values(): yield from strings(v)
    elif isinstance(x, list):
        for v in x: yield from strings(v)
    else:
        yield x

ph = lambda d: sorted(re.findall(r'\{\w+\}', ' '.join(strings(d))))
ref = shape(EN); bad = 0
for n, d in [('pt', PT), ('de', DE), ('es', ES), ('pl', PL)]:
    s = shape(d)
    miss = set(ref) - set(s); extra = set(s) - set(ref)
    if miss or extra:
        bad += 1
        print(n, 'missing', sorted(miss)[:8], 'extra', sorted(extra)[:8])
    if ph(d) != ph(EN):
        bad += 1
        print(n, 'placeholders', ph(d), 'vs', ph(EN))
print('OK' if not bad else 'FAIL')
sys.exit(1 if bad else 0)
