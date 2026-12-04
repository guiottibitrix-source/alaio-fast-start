"""Dados de mercado do playbook. Valores em formato EN ("1,000"); loc() converte para o idioma.
Só entram números com fonte pública. † = fonte única / baixa confiança. None = n/d."""
import re

# (US, EU, "baseado em")
ROWS = [
 ('US$ 100–200 ({ag}) · US$ 40–100 ({fr})', '€ 80–120', 'Clutch, Vantage Point, Upwork, freelancermap, ITJobsWatch'),
 ('US$ 50–150', '€ 80–100', 'Clutch, freelancermap, Vantage Point'),
 ('US$ 1,000–5,000', '€ 350–4,000', 'ivato, BeUpSoft, ACP Group'),
 ('US$ 1,500–5,000', '€ 1,500–5,000', 'HubSpot onboarding, INSIDEA, Cynoteck, Dpoint, BeUpSoft'),
 ('US$ 5,000–15,000', '€ 5,000–15,000', 'Cynoteck, HubSpot agencies, Dpoint, Cenauslug, ACP Group'),
 ('US$ 15,000–50,000+', '€ 15,000–40,000+', 'Vendor guides, Cenauslug, Odoo Success Packs'),
 ('US$ 500–900', '€ 640–960', 'Training marketplaces'),
 ('US$ 2,000–10,000', '€ 2,000–10,000', 'ACP Group (20–65 h) × rate'),
 ('US$ 1,650–3,800 / mo', '€ 500–2,500 / mo', 'Vantage Point, ACP Group, B24consult'),
 ('US$ 4,800–9,500 / mo', None, 'Vantage Point, Clientell'),
]

# coluna local por idioma: (cabeçalho, {linha: (texto, dagger)}, fontes)
LOCAL = {
 'pt-BR': ('BRASIL (BRL)', {0: ('R$ 110–240 /h (freelancers)', False), 1: ('R$ 50–150 /h (freelancers)', False)}, 'Agilize 2026; Agendor / Monitor do Mercado 2026'),
 'de':    ('DEUTSCHLAND (EUR)', {0: ('€ 100–135 /h (Freelancer, netto)', False), 1: ('€ 80–100 /h', False)}, 'freelancermap Freelancer-Kompass 2026'),
 'pl':    ('POLSKA (PLN)', {0: ('PLN 250–500 /h', True), 1: ('PLN 180–350 /h', True)}, 'Bizky.ai 2026 (źródło ogólne)'),
 'es':    ('MÉXICO (MXN)', {0: ('MXN 1,500 /h', True), 7: ('MXN 15,000–80,000', True)}, 'Fencode, DuoTach 2026'),
 'en':    None,
}

SEP = {'en': ',', 'pt-BR': '.', 'de': '.', 'es': '.', 'pl': ' '}
NA = {'en': 'n/a', 'pt-BR': 'n/d', 'de': 'k. A.', 'es': 'n/d', 'pl': 'b/d'}
CUR = {'en': 'US$', 'pt-BR': 'R$', 'de': '€', 'es': 'US$', 'pl': 'US$'}
# preços de lista Vibe+ (mensal, USD) conforme o PDF original; sem conversão para outras moedas
PRICES = ['US$ 89', 'US$ 199', 'US$ 399', 'US$ 799']


def loc(s, lang):
    """converte separador de milhar de '1,000' para o idioma."""
    if s is None:
        return NA[lang]
    sep = SEP[lang]
    return re.sub(r'\d{1,3}(?:,\d{3})+', lambda m: m.group(0).replace(',', sep), s)


AG = {'en': ('agencies', 'freelancers'), 'pt-BR': ('consultorias', 'freelancers'), 'de': ('Beratungen', 'Freelancer'), 'es': ('consultoras', 'freelancers'), 'pl': ('firmy', 'freelancerzy')}


def table(lang):
    """linhas prontas: [(us, eu, local|None, based)], cabeçalho local, fonte local."""
    loc_cfg = LOCAL.get(lang)
    out = []
    for i, (us, eu, based) in enumerate(ROWS):
        lc = None
        if loc_cfg:
            v = loc_cfg[1].get(i)
            lc = (loc(v[0], lang) + (' †' if v[1] else '')) if v else NA[lang]
        out.append((loc(us.replace('{ag}', AG[lang][0]).replace('{fr}', AG[lang][1]), lang), loc(eu, lang), lc, based))
    return out, (loc_cfg[0] if loc_cfg else None), (loc_cfg[2] if loc_cfg else None)
