#!/usr/bin/env python3
"""Gera content/<idioma>/partners.json (lista "Get inspired by other partners" por mercado) e baixa os logos em public/assets/trust/.
Fonte: diretório público de parceiros (bitrix24.com / .de / .es / .pl / .com.br), dez/2026. Textos resumidos em inglês.
Uso: python3 tools/partners_data.py [--logos]"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U = 'https://partners.bitrix24.com/upload/iblock/'
LOGO = {  # slug -> arquivo no host de parceiros (espaços já codificados)
 'intreface': '0cd/93qmgaebzlgfrn2m8z1bp2s7k33vqgvt/logo%20with%20light%20blue.png', 'genesis': 'a4d/h3pv38zmwd8hsvji7yhnvh03z6oi9856/Genesis%20Logo%20500Px.png',
 'fullview': 'f0b/block%20and%20font%20M.png', 'saabsoft': '422/maa4h6glp4trop0paq3k3ua5ef9brj5r/Saabsoft-logo.png',
 'adigitrans': '2cd/ctsd3b7l1nnrfrwj8ow2tun7obyyd3mg/Logo%20Adigitrans.jpg', 'webbee': '9fc/wmay9ge33ltsdqgd2i66pxxpgy8scupk/webbee-bitrix24-gold-partner-logo.png',
 'bit24': '240/1c359w96fckuuttmxmng65ycvpdi613p/Logo_Bit24_negro_petit.png', 'mavi': '972/d9szegu06y5hrnuggt11os4bo74widun/MAVI_logo_mail_full_eng_blue_500.png',
 'itrix': '0d2/sadsihmujwurncp0zwmgujoru9lbbqx1/logo%20itrix%20499x499.png', 'bitx': '7fc/y8ffu7uhrgmzf0eq9635t2ojug9ctsvh/BitX%20500-180.png',
 'mediasol': 'ee1/logo_site_pl.png', 'sellero': '195/0zc7zkkgn938ej8gb45qwzt0szih0ntn/projekt_bez_nazwy_1x%20(1).png',
 'togma': '4ec/tog_logo_nazwa_zlogo(400x100).png', 'alpha': '3df/f1nm543293dm3cyqq8jyni92lo6n6hhv/Alpha_Digital_500p.png',
 'keyframe': '607/ke24xmcyqtxsw9etvhkzfxllr4lppqe6/Frame%204%20(1).jpg', 'sigly': '70d/vnlmsrd7kn13j4y7c9lp2id5dyx3xckl/8748053E-D58F-43C6-9B5A-D5A5C3060DB1%202-2-2.png',
 'linxys': 'bd8/linxys-logo.png', 'wam': '5b9/7z0yeqtg8s7btbdemmuz55zljsqhx2xp/WAM_logo.png', 'officedigital': '026/logo_office-digital_ws-bl_klein.png',
 'godigital': 'a10/drnn9fln72ytqo7k1lxi4zhvnq385jax/Bild%20GoDigital.png', 'kmu': '105/i04bwnihea0tkqj3tfky640jmp2k8e67/kmu-tools_logo-neu2a-sub-500px.png',
 'cc': 'd19/a5q9nzoacqmxe7o3ng6orei6m1uqebdd/Consulting%20Logo%20Vertikal%20(255%20x%20255%20px)%20(1).jpg', 'visoma': 'a1e/logo.png',
 'spider': 'bcd/ocipqvps45ebgvxuba235vk5uxf07i66/SG_Logo_2024_bitrix_24.png', 'facts42': 'd18/jxzmv9vjowiv0tr1h0w2hta1zbxsypqv/Facts42_444x110.png',
 'asesores': '3b1/xl56ojq0myt60e6rza778p55nkla3704/image%20(8917).png', 'es24': 'e53/LOGO%20ES24_Vertical-01.png', 'alkem': '020/logo%20alkem%20partner%20(500x500).jpg',
 'informunity': '828/kr7xjphoqjkbh2bj6arvlm7oy664jtbb/WhatsApp%20Image%202025-11-14%20at%2021.44.34.jpeg',
}
T = {'CRM': 'CRM and business automation', 'WEB': 'Web development', 'TEL': 'Telephony and VoIP integration', 'ONP': 'On-premise deployment', 'VIBE': 'Safe Alaio Vibecode development',
     'ENT': 'Large-enterprise implementation', 'HR': 'HR and project management', 'API': 'API integration and app development', 'MIG': 'Cloud to on-premise migration',
     'LOC': 'On-premise localization', 'INTRA': 'Social intranet'}
ALL = 'CRM WEB TEL ONP VIBE ENT HR API MIG LOC INTRA'
# slug: (nome, local · nível, resumo, [tags], site)
P = {
 'intreface': ('Intreface', 'Brooklyn (US), York (UK), Hong Kong · Gold · Authorized training provider', 'Full Alaio implementation and support from a Gold partner with 10+ years of experience: business process analysis, customization, training and support, with offices in the US, UK and Hong Kong.', 'CRM TEL ONP ENT HR API MIG INTRA', 'intreface.com'),
 'br24': ('Br24', 'Florianópolis, Brazil · Gold · Authorized training provider', 'Authorized training provider and Latin America distributor with 8+ years in the partner program. Claims 1,500+ implementations, 8,000+ certified students and 47,000+ implementation hours, plus app development, integrations and support.', 'CRM ENT INTRA', 'br24.io'),
 'bit24': ('Bit24', 'Andorra and Spain · Gold · Authorized training provider', 'Spanish-language partner since 2018 working from Andorra. CRM implementation and automation, AI integrations through its own MCP server, custom development, licensing advice, and training and support in Spanish.', 'CRM ONP VIBE HR API INTRA', 'bit24.com'),
 'linxys': ('LINXYS', 'Munich, Stuttgart, Zurich, St. Gallen, Vienna · Gold · Authorized training provider', 'Consulting, customization, IT support and training across Germany, Switzerland and Austria. Trains end users in its own training centers, on site or by webinar. Won best implementation project in 2025.', ALL.replace(' VIBE', ''), 'linxys.ch/fuehrender-bitrix24-goldpartner-europa'),
 'genesis': ('Genesis Systems', 'Istanbul, Chicago, Riyadh · Gold · Authorized training provider', 'IT solutions provider founded in 2009 that offers business productivity solutions and professional services, specialized in Alaio implementations and custom module development. Works in English, Turkish and Arabic.', 'CRM WEB TEL API', 'genesis-system.net'),
 'fullview': ('FullView Solutions', 'Johannesburg, South Africa · Gold · Authorized training provider', 'Designs and runs business systems on Alaio: maps processes, then delivers implementation, automation, integrations and custom development, plus team training.', 'CRM WEB TEL ONP ENT HR API MIG INTRA', 'fullviewsolutions.co.za'),
 'saabsoft': ('Saabsoft Technologies', 'Dubai, United Arab Emirates · Gold', 'Gold partner since 2016 implementing, configuring and customizing Alaio across the UAE and Middle East, with integrations, API and app development, migration and training. Also builds its own apps, such as a WhatsApp Business connector.', 'CRM WEB TEL ONP ENT HR API MIG LOC INTRA', 'saabsoft.com'),
 'adigitrans': ('ADIGITRANS', 'Hanoi and Ho Chi Minh City, Vietnam · Gold', 'Vietnamese digital-transformation consultancy with 35+ years of business-consulting experience and 2,500+ clients served. Has offered Alaio-based transformation packages since 2012.', ALL, 'adigitrans.com'),
 'webbee': ('Webbee', 'Auckland (NZ), Brisbane (AU), Aliso Viejo (US) · Gold · Authorized training provider', 'Serves New Zealand, Australia and Oceania with installation, implementation, customization, integration, module and app development, training, support, hosting and telephony.', 'CRM TEL ONP VIBE ENT HR API MIG INTRA', 'webbee.co.nz'),
 'crmthink': ('CRMThink', 'Joinville, Brazil · Gold · Authorized training provider', 'Covers the whole Alaio journey: subscription, deployment, support, training and integration, with 30+ professionals and 250+ projects delivered.', 'CRM TEL ENT API', 'crmthink.com.br/lp-crmthink'),
 'tlj': ('TLJ Tech', 'Osasco, Brazil · Gold · Authorized training provider', 'Alaio implementation specialists that also offer customer service, performance digital marketing and tailored technology solutions.', 'CRM WEB', 'tlj.net.br'),
 'arrecife': ('Arrecife Digital', 'Recife (Brazil) and Lisbon (Portugal) · Gold · Authorized training provider', 'IT consultancy that helps companies reach their goals by implementing, training and supporting Alaio. Won first place for best implementation project in 2025.', 'CRM WEB TEL VIBE HR API INTRA', 'arrecifedigital.com.br'),
 'fluidz': ('Fluidz', 'Joinville, Brazil · Gold · Authorized training provider', 'RevOps consultancy that turns sales and CRM challenges into growth, with ongoing follow-up and mentoring based on methods validated with hundreds of clients.', 'CRM HR API INTRA', 'fluidz.com.br'),
 'nia': ('Nia', 'Florianópolis, Brazil · Gold', 'An intelligence hub focused on business automation, using AI and smart solutions to speed up digital transformation across many sectors.', '', 'nia.tech'),
 'uctech': ('UC Technology', 'Campinas, Brazil · Gold', 'One of Brazil’s largest unified-communications specialists: telecom infrastructure, contact center and CRM, with consulting, deployment, app development and customization focused on customer experience.', '', 'uctechnology.com.br'),
 'erp24': ('ERP24', 'Porto, Portugal · Gold', 'Supports Portuguese businesses with 100+ clients, offering training (in person and online), integrations and digital marketing for websites and e-commerce.', 'CRM WEB TEL ONP ENT HR API LOC INTRA', 'erp24.pt'),
 'traevo': ('TRAEVO', 'Brasília, Brazil · Gold', 'Helps companies with digital transformation on Alaio, covering communication, project management, document sharing and team organization, plus support, training and consulting.', 'CRM', 'traevo.com.br'),
 'wam': ('WAM IT', 'Hamburg, Düsseldorf, Berlin · Gold · Authorized training provider · Mentor', 'Focused only on Alaio since 2016: tariff selection, hosting models, CRM and intranet rollout, process automation, configuration, programming, data migration, technical support with SLA and training.', ALL, 'wam-it.de/bitrix-by-wam'),
 'officedigital': ('Office Digital 24', 'Erfurt, Germany · Gold', 'Full-service digitalization provider with individual solutions, with industry experience in photovoltaics, tax advisors, coaching, sales, trades and associations.', 'CRM WEB TEL HR API INTRA', 'office-digital.org'),
 'godigital': ('Go Digital Software', 'Berlin (Germany) and Basel (Switzerland) · Gold', 'Partner since 2014 with a 15-person team and 100+ projects: introduction and migration, custom extensions and apps, and connections to ERP, accounting and phone systems, with experience in finance and insurance.', 'CRM ONP ENT API MIG INTRA', 'go-digital-software.de/bitrix24'),
 'kmu': ('KMU Tools', 'Weyhe, Germany · Gold', 'Internet agency and digital hub for SMEs: ERP and CRM, groupware, social networking, all-in-one eCommerce, content management, AI workflows and server and cloud datacenter.', 'CRM TEL ONP HR API MIG INTRA', 'kmu-tools.de/bitrix24'),
 'cc': ('CC Consulting', 'Dortmund, Germany · Gold', 'Consulting and implementation, automation, development and customization, web development with API integration and telephony. Also an accredited funding partner offering up to 80% state funding for projects.', 'CRM WEB ONP API', 'cc-consulting.gmbh/crm'),
 'visoma': ('visoma', 'Uelzen, Germany · Gold', 'Digital presence provider covering webshops, intranets, smartphone apps and websites.', 'CRM WEB ONP API MIG INTRA', 'visoma.de'),
 'spider': ('spidergroup', 'Fulda, Germany · Gold', 'Digitalization, IT and ergonomic office work, with CRM, ERP and digital-signature solutions, web and software development, IT infrastructure and support for communication platforms.', '', 'spidergroup.de'),
 'facts42': ('FACTS42', 'Berlin, Germany · Gold', 'Subsidiary of the financing broker HYPOFACT. Offers a combined Alaio, API and marketing package for the financing market.', 'API', 'facts42.de'),
 'asesores': ('asesores-e', 'Mexico City and Latin America · Gold · Authorized training provider', 'Group with 15+ years and 450+ implementations in Latin America, a Spanish-speaking distributor of cloud subscriptions offering training, consulting, implementation and custom development.', ALL, 'asesores-e.com'),
 'es24': ('Es24CRM (Grupo Estrategos)', 'Guayaquil, Ecuador · Gold · Authorized training provider', 'Provides consulting, development, training and support across Latin America, with offices in Mexico City, Santiago, Bogotá and Lima.', 'CRM WEB TEL ONP ENT HR API MIG LOC INTRA', 'es24crm.com'),
 'alkem': ('ALKEM', 'Buenos Aires (Argentina) and Miami (US) · Gold · Authorized training provider', 'Digital transformation, systems implementation and business consulting: cloud and self-hosted implementation, in-company and remote training, Spanish technical support and API app development.', '', 'bitrix24.alkem.com.ar'),
 'informunity': ('InformUnity', 'Mexico City and Madrid · Gold', 'Gold partner with 15+ years solving automation problems of any complexity, operating in Spain, Mexico and Latin America.', ALL, 'informunity.es'),
 'mavi': ('MAVI team', 'Warsaw, Poland · Gold', 'Team of experienced specialists who have delivered projects for companies in Poland and other EU countries, rolling out dynamic, stable business-management systems and building sales processes.', '', 'pl.mavi.team'),
 'itrix': ('ITrix', 'Poznań, Poland · Gold · Authorized training provider', 'Implementations, training and consulting on Alaio, including onboarding whole teams and organizing company information and documents. Won first place for training content in 2024.', 'CRM WEB TEL ENT HR INTRA', 'itrix.pl'),
 'bitx': ('BitX', 'Poznań, Poland · Gold', 'Helps small and medium businesses organize sales and customer relationships: sales-process analysis, implementation, automation, custom apps and integrations, training and support.', 'CRM WEB TEL ONP API MIG INTRA', 'bitx.pl'),
 'mediasol': ('mediaSol (support.pl)', 'Warsaw, Poland · Gold', 'More than 10 years of successful Alaio projects: business analysis, customization, support, training and hosting, plus app development and integrations. Works in English, Polish and Russian.', 'CRM TEL ONP HR API MIG INTRA', 'support.pl'),
 'sellero': ('SelleroGroup', 'Prymusowa Wola and Poznań, Poland · Gold', 'CRM implementation and optimization, business process automation, internal communication, training, technical support and document management.', 'CRM TEL HR API INTRA', 'sellerogroup.pl'),
 'togma': ('Togma', 'Warsaw, Poland · Gold', 'Implementation firm for customer experience, project management and IoT systems: presentations, training, business analysis, configuration, support and license reselling.', 'CRM WEB TEL ONP HR API MIG INTRA', 'bitrix24.togma.pl'),
 'alpha': ('Alpha Digital', 'Warsaw, Poland · Gold · Authorized training provider', 'Over 200 projects: business-process analysis and consulting, automation, full implementation, training, technical support and license sales, in Polish, English and Russian.', 'CRM', 'alphadigital.pl'),
 'keyframe': ('KeyFrame Lab', 'Wrocław, Poland · Gold', 'Division of Business Link Poland working since 2014 on digitizing and automating business processes in marketing, sales, HR and logistics, with API data exchange and staff training.', '', 'keyframelab.pl'),
 'sigly': ('Sigly', 'Gorzów Wielkopolski, Poland · Gold', 'Implements Alaio: CRM setup, sales automation, customer service, team workflows and integrations, plus lead-generating marketing tied to the CRM.', '', 'crm.sigly.pl'),
}
LISTS = {
 'en': ['intreface', 'br24', 'bit24', 'linxys', 'genesis', 'fullview', 'saabsoft', 'adigitrans', 'webbee'],
 'pt-BR': ['br24', 'crmthink', 'tlj', 'arrecife', 'fluidz', 'nia', 'uctech', 'erp24', 'traevo'],
 'de': ['linxys', 'wam', 'officedigital', 'godigital', 'kmu', 'cc', 'visoma', 'spider', 'facts42'],
 'es': ['asesores', 'es24', 'alkem', 'informunity', 'bit24', 'br24', 'crmthink', 'tlj', 'fluidz'],
 'pl': ['mavi', 'itrix', 'bitx', 'mediasol', 'sellero', 'togma', 'alpha', 'keyframe', 'sigly'],
}
HAVE_LOGO = {'br24', 'crmthink', 'tlj', 'arrecife', 'fluidz', 'uctech', 'erp24', 'traevo'}
NO_LOGO = {'nia'}


def logos():
    from PIL import Image
    out = os.path.join(ROOT, 'public/assets/trust')
    tmp = '/tmp/partner_logo_dl'
    for slug, path in LOGO.items():
        dst = os.path.join(out, f'p-{slug}.png')
        if os.path.exists(dst):
            continue
        r = subprocess.run(['curl', '-s', '-m', '40', '--cacert', '/root/.ccr/ca-bundle.crt', '-o', tmp, '-w', '%{http_code}', U + path], capture_output=True, text=True)
        try:
            im = Image.open(tmp).convert('RGBA'); im.thumbnail((400, 400)); im.save(dst, optimize=True); print('ok', slug, im.size)
        except Exception as e:
            print('FAIL', slug, r.stdout, e)


def build():
    for lang, slugs in LISTS.items():
        items = []
        for s in slugs:
            n, w, p, tags, site = P[s]
            o = {'n': n, 'w': w, 'p': p, 'tags': [T[t] for t in tags.split()], 'site': site}
            if s not in NO_LOGO:
                o['logo'] = 'p-' + s
            else:
                o['ini'] = 'NI'
            items.append(o)
        d = os.path.join(ROOT, 'content', lang)
        os.makedirs(d, exist_ok=True)
        json.dump(items, open(os.path.join(d, 'partners.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(lang, len(items))


if __name__ == '__main__':
    if '--logos' in sys.argv:
        logos()
    build()
