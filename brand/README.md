# Alaio brandbook: guia rápido do projeto

Fonte da verdade das regras de marca usadas no app **Alaio Fast Start**. Tudo aqui foi lido das páginas do brandbook que o time enviou
(imagens em `reference/pages/`). Valores marcados com (?) foram lidos de capturas de tela e valem uma conferência com o brandbook original.
**Todo material novo enviado pelo time deve ser salvo aqui** (arquivos em `logos/`, `fonts/`, `illustrations/`, `patterns/`, `reference/pages/`) e as regras novas acrescentadas neste arquivo.

## Cores principais
| Nome | HEX | CMYK | Pantone |
|---|---|---|---|
| Friendly Purple | `#A677FC` | C50 M60 Y0 K0 | 2655 C |
| Creative Violet (destaque principal) | `#7438E3` | C80 M88 Y0 K0 | 2725 C |
| Honey Yellow (complemento) | `#FFD972` | C0 M13 Y60 K0 | 116 C |
| Midnight Ink (texto/fundo escuro) | `#251E49` | C50 M60 Y0 K70 | |
| Pure White | `#FFFFFF` | | |
| Lavender Mist | `#F4EEFF` | C5 M10 Y0 K0 | |
| Vanilla Glow | `#FFF2CD` | C0 M5 Y20 K0 | |
| Soft Cloud | `#F4F4F4` | C0 M0 Y0 K5 | |
| Pink (só no degradê) | `#FF8AF3` | | |

Violeta é o acento principal; o amarelo quente é o complemento.

## Cores das ferramentas (uma por produto)
CRM `#5869EE` · AI Assistants `#A677FC` · Tasks `#EE5EA0` · Collaboration `#FF7073` · HR & Automation `#FF9900` · E-commerce `#FFC800`.
Cada uma tem uma paleta de tons (50 a 950). Os tons claros combinam com texto escuro e os escuros com texto claro.
No app, as 5 lições usam CRM, AI, Tasks, Collaboration e HR; a revisão final usa E-commerce.

## Degradê
- **Principal:** `#7438E3 → #A677FC → #FF8AF3 → #FFD972` (violeta ao amarelo; é o mesmo do logo).
- **Monocolor:** Purple Bright `#7438E3 · #AA83F2 · #CCB9F9`; Yellow Bright `#FF9900 · #FFD80D · #FFE941`. Violeta para temas de IA/TI; amarelo para emoção/pessoas.
- **Complexo:** permitido criar novos, desde que só com cores da marca.

## Texto sobre fundo (contraste)
- Fundos claros (branco, Soft Cloud, Lavender Mist, Vanilla Glow): texto **Midnight Ink** ou **Creative Violet**. **Proibido** Friendly Purple e amarelo como texto sobre claro.
- Fundo Midnight Ink: branco, amarelo, roxo.
- Fundo Friendly Purple: só Midnight Ink. Fundo Creative Violet: branco ou amarelo. Fundo Honey Yellow: Midnight Ink.
- Combinações de 2 e 3 cores (temas Light, Bright, Dark) e geradores de banner estão na página "Combinações de cores".

## Proporção de cores em banners
Base 60–80% (branco, lavanda, cloud, vanilla; tinta para tema escuro) · acento/degradê 15–30% · ferramentas 0–20%.
Exemplos: neutro 80/15/5 · marca+ferramentas 60/20/20 · marca 70/30/0. Ao mostrar as 6 ferramentas, dar o mesmo espaço a todas.

## Tipografia
- **Google Sans Flex** (Medium 500, Semibold 600): títulos grandes, botões, destaques.
- **Inter** (Regular 400, Medium 500, Semibold 600): texto corrido, títulos pequenos, links.
- **Noto Sans**: árabe (Noto Sans Arabic), georgiano, vietnamita (fora do sistema principal).
- Regras: não usar CAIXA ALTA para destacar; um destaque por vez (negrito **ou** cor **ou** tamanho); no máximo um tom de acento por bloco de texto.
- Arquivos locais: `fonts/` (Inter latim e cirílico). Faltam: Inter latin-ext (polonês, turco, sérvio), Google Sans Flex, Noto Sans.

## Logo
- Versões: horizontal com degradê (escura para fundo claro, branca para fundo escuro), vertical, sinal (`atom-sign`), monocromáticas (Midnight Ink e branca, também em cores de produto e sobre degradê).
- Construção em módulos h1/h2. **Área de proteção = o ponto do símbolo** em volta do logo.
- Fundo: versão escura em branco/Soft Cloud/Lavender/Vanilla; branca em Midnight Ink. Em foto ou degradê complexo, usar **cápsula** (Midnight Ink com logo branco, ou branca com logo escuro).
- **Proibido:** girar, recolorir partes, mudar proporções, deformar, trocar símbolo e texto de lugar, mudar a cor da cápsula, usar o logo principal em fundo roxo/azul sem cápsula, sobre foto sem cápsula ou sobre degradê complexo de baixa leitura.
- **Produtos:** "alaio" em tinta + nome do produto na cor da ferramenta (ex.: alaio Tasks). Versões curta (sinal + nome) e ícone do produto.
- **Alaio Partners:** logo do programa de parceiros (`partner-logo-dark/white`, com borda/cápsula, curto). Usado em páginas do programa, portal, apresentações e eventos.
- **Co-branding:** dois logos separados por linha vertical; posição fixa (Alaio à esquerda); mesmas proibições; cápsula sobre foto.
- Selos de nível: `badges/`. Arquivos: `logos/`. Faltam: vertical, atom-sign, monocromáticos, partner-logo (SVG).

### Proposta nossa (NÃO aprovada pelo brandbook)
`logos/alaio-fast-start-*.svg`: logo "alaio" oficial + "Fast Start" em Google Sans Flex Semibold, altura de capitular igual à letra "l".
Claro: Fast Start em Creative Violet. Escuro: Friendly Purple. Curto: símbolo + nome. Validar com o time de marca antes de uso externo.

## Ilustração
Personagem **Aksis (Axis)**: aitiista adulto, forte, atrapalhado e simpático; cabelo escuro cacheado, nariz triangular, queixo anguloso, camisa com colarinho e gravata preta, bolso com degradê.
Estilo: traço preto de marcador sobre fundo branco, formas planas, sem sombra; **um único acento em degradê** (`#7438E3 → #A677FC → #FF8AF3 → #FFD972`), sem contorno preto no degradê; uma ação, uma emoção, um objeto de destaque.
`illustrations/axis-face.png`: rosto recortado (baixa resolução, ~60 px de origem) **com sorriso, óculos e sobrancelha suave** (versão amigável feita por nós para o assistente; não existe no brandbook).
`axis-face-original.png` é o recorte sem edição. `axis_friendly.py` gera a versão amigável.

## Padrões
Base (sinal repetido em grande escala), pontilhado (sinal na malha de pontos, ótimo em Midnight Ink), dinâmico (sinal com círculos grandes), e padrões por ferramenta. Regras: não distorcer, manter escala e ritmo, só cores da marca, manter orientação, não competir com o conteúdo.

## Conceito visual
Metáfora do **fluxo**: formas se conectam e se transformam, cores passam suavemente de uma para outra (blobs, "perfuração" do sinal). Cartões com canto arredondado e recorte diagonal (forma do sinal). As ferramentas formam um ecossistema.

## Materiais de marca e telas de produto
Banners: pessoas reais, emoções naturais, fundo liso ou padrão, retrato grande e poucos detalhes. Telas de produto: mostrar por função, simplificar, integrar à vida real (vista de produto, simplificada, geral, integrada).

## Exemplos de aplicação (lote 2: `reference/examples/`)
- **Site Alaio Partners (hero):** fundo Midnight Ink com globo em linhas finas e brilho de degradê (violeta, rosa, amarelo) nas bordas e na base. Logo "alaio Partners" em **cápsula branca** no topo. Título em Google Sans Flex Medium, branco e centralizado; subtítulo em Inter. Botões em pílula: principal em Lavender Mist com texto Midnight Ink; secundário só com contorno branco. Menu branco com botão "Start for free" em Midnight Ink, cantos arredondados.
- **Capa de rede social:** degradê suave lavanda, rosa e amarelo com globo; fotos como polaroides inclinadas com legenda; logo em cápsula; título em Midnight Ink. Avatar: círculo com degradê e o sinal em branco.
- **Slide (`slide-headline-accent-word`):** cartão branco com borda em degradê. Título grande em Midnight Ink com **uma palavra em cor de ferramenta** e um **ponto final colorido** como assinatura. Subtítulo em tinta com opacidade. Autor: foto redonda + círculo com o sinal na cor da ferramenta.
- **Tiles de números (`stat-tiles`):** blocos de cantos bem arredondados em coral, violeta, amarelo e Midnight Ink. Números enormes em peso leve, rótulo pequeno no topo; texto escuro sobre amarelo e branco sobre os demais.
- **Banner de ferramenta (`crm-tags-banner`):** tags em pílulas brancas que se **fundem** (formas conectadas), sobre degradê da cor da ferramenta que some em branco; nome do produto em Midnight Ink com ponto colorido.
- Padrões de layout que se repetem: cantos muito arredondados (cartões ~24px, botões em pílula), muito espaço em branco, um acento por peça, ponto final colorido como marca registrada.

### Lote 3 (`reference/examples/`)
- **`banner-headline-photo-ui-card`:** título em Midnight Ink com **uma palavra em Creative Violet** (a ênfase); subtítulo em tinta com opacidade; ponto violeta solto no canto. Fundo branco com brilhos suaves de lavanda e amarelo. Foto grande com cantos arredondados e um **cartão de interface** (tarefa) sobreposto, mais etiquetas pequenas.
- **`three-folder-cards`:** três cartões em rosa (Tasks), amarelo e roxo, com **recorte de aba** (forma de pasta, cantos internos arredondados que encaixam um no outro). Numeração "01." em peso leve e título em Google Sans Flex Semibold. Rótulos em pílula Midnight Ink com cursor ("Ok!", "Nice!"). Texto branco sobre rosa e roxo; escuro sobre amarelo. Pontilhado discreto no fundo.
- **`cta-url-bubble-device`:** chamada para ação em **balão violeta** com cantos arredondados e uma "cauda" com seta circular; título grande em tinta; logo "alaio Partners" (sem cápsula, em fundo claro) no canto; foto dentro de moldura de dispositivo, com botões redondos brancos (microfone, câmera).
- **`dark-gradient-title-avatars`:** fundo Midnight Ink com pontilhado e brilho de degradê (rosa, violeta, amarelo) nas bordas e na base. Título em duas linhas: "Team" branco e "Workspace" com **gradiente de roxo para rosa claro dentro do texto**. Avatares redondos com borda colorida e **ícones de cursor** flutuando.
- **`dots-data-viz`:** fundo escuro; número enorme em Friendly Purple e texto branco. Dado mostrado como **bolinhas de tamanhos variados**: roxo = usa, amarelo = não usa; legenda pequena. O pontilhado do fundo usa o sinal em miniatura.
- Regras que se repetem: cantos grandes e formas de "aba/balão" que se encaixam; gradiente dentro do texto só em fundo escuro; no máximo duas cores de dado; foto com UI sobreposta; cursores e avatares redondos dão a ideia de colaboração.

### Lote 4 (`reference/examples/`)
- **`dark-thank-you-orbit`:** fundo Midnight Ink com pontilhado e brilho de degradê só na borda direita. Título gigante branco em Google Sans Flex. Balão violeta com o endereço e seta em círculo **amarelo**. Círculo branco com "+" (borrado nas bordas) como botão central, órbita em linha fina e avatares redondos com borda colorida; rótulo "Become a partner" em pílula Midnight Ink com cursor.
- **`dark-headline-yellow-photo`:** título em duas linhas, **primeira branca e segunda em Honey Yellow**. Texto de apoio em Inter branco. Foto com cantos muito arredondados, sobreposta por **cartões de interface** (rosa claro com ícone vermelho; menu roxo escuro em pílulas). Logo "alaio Partners" no canto, sem cápsula, em fundo Midnight Ink.
- **`story-avatar-plus`:** formato vertical (story). Foto redonda com fundo violeta + círculo **amarelo com "+"** lado a lado (convite a participar), título branco curto, logo embaixo.
- **`violet-community-photo`:** fundo **Creative Violet** com a palavra "alaio" gigante em violeta mais claro, atrás de uma foto de grupo recortada, com roupas nas cores da marca. Etiqueta branca "Business Community" com ícone, e um selo laranja (cor HR) com ícone.
- **`partner-cards-find`:** vertical. Quatro cartões inclinados com foto, fundo de cor da marca (violeta, azul, amarelo, rosa), nome e cidade com bandeira, e título "Find a partner in your language". Logo embaixo.
- Regras que se repetem: em fundo escuro o logo "alaio Partners" vai **sem cápsula**; segunda linha do título pode ser amarela; formas redondas (círculo com "+") para convidar; fotos de pessoas reais, sorrindo, com cores da marca na roupa e fundo liso de cor da marca; pontilhado do sinal em Midnight Ink.

### Lote 5 (vistas na conversa; **arquivos originais não chegaram ao ambiente**, reenviar para salvar em `reference/examples/`)
- **Partner Journey Map:** fundo Soft Cloud; título em Midnight Ink; pílula Midnight Ink "Five steps to success" com um **botão "+" que se funde à pílula** (forma conectada). Pessoa caminhando sobre **cinco degraus trapezoidais** nas cores das ferramentas (laranja, coral, rosa, roxo, azul): o percurso em 5 etapas. Logo "alaio Partners" sem cápsula em fundo claro. Combina com as 5 lições do app.
- **Become a part of the business community:** fundo Creative Violet com **formas de canto recortado** em violeta claro nas bordas; texto branco; foto de grupo recortada com roupas coloridas; logo "alaio Partners" em **cápsula branca** sobre o violeta.
- **Partner Program:** variante escura do "Team Workspace": logo "alaio" (colorido) acima, título "Partner" branco e "Program" em degradê roxo-rosa, avatares com cursores.
- **Cartão de curso (`from zero to hero`):** moldura Midnight Ink com cartão branco interno de cantos arredondados; título em tinta; logo "alaio" embaixo à esquerda e **botão redondo violeta claro com seta** embaixo à direita. Formato ideal para um cartão de curso/lição.
- **Cartão de depoimento:** cartão Midnight Ink com moldura branca; aspas grandes brancas, frase em branco, autor com foto redonda, nome e cargo embaixo.

### Lote 6: "Success stories" e palestrante (vistas na conversa; **originais não chegaram ao ambiente**, reenviar para salvar)
- **Cartões verticais "Partners · Success stories":** fundo Midnight Ink com pontilhado. No topo, **pílula larga** com o logo "Partners" (branco) à esquerda e a categoria "Success stories" à direita; a pílula muda de cor por peça (violeta, azul, amarelo, coral), com texto branco ou escuro conforme o contraste. Título branco em duas linhas. Abaixo, **duas fotos** de cantos arredondados (fundo violeta degradê ou cenário real) com nome em branco e cargo em tom menor.
- **Cartão de palestrante:** logo "Partners" em cápsula branca no topo esquerdo; **foto circular grande** sobre círculo violeta no canto direito; etiquetas em pílula rosa (Speaker, CEO) com texto escuro; nome muito grande em branco, cargo em tom menor; **logo da empresa do convidado** em cartão branco no canto inferior direito.
- Uso possível no app: o cartão de "equipe/gerente" e as histórias de sucesso das lições seguem este modelo (foto arredondada, nome grande, cargo pequeno, etiquetas em pílula).

### Lote 7 (salvo em `reference/examples/`): cartões de palestrante e de pessoa
- **`speaker-card-blue|yellow|coral`:** o mesmo cartão em três cores de fundo (azul CRM `#5869EE`, amarelo, coral). O fundo muda e o círculo da foto, as etiquetas e o logo trocam junto: azul com círculo laranja e etiquetas amarelas; amarelo com círculo rosa e etiquetas rosa; coral com círculo violeta e etiquetas violeta. Texto: branco sobre azul e coral, **Midnight Ink sobre amarelo**. Logo "Partners" em cápsula (branca em azul/coral, Midnight Ink em amarelo). Pontilhado do sinal no fundo.
- **`person-photo-card-joao|isaque`:** foto de pessoa real em tela cheia com degradê da cor da marca subindo de baixo; logo "alaio" em **cápsula Midnight Ink** no canto superior direito; embaixo, pílula com **seta + nome** (violeta ou azul) e pílula branca com o cargo. Os nomes reais da equipe (João Guiotti, Isaque Ferreira) aparecem aqui como exemplo; **boa referência para o cartão de "Seu gerente" no app**.
- Regra: a cor de fundo escolhida define as cores de apoio, sempre dentro da paleta das ferramentas, com contraste checado.

### Lote 8 (salvo em `reference/examples/`): vídeo e evento
- **`video-caption-*` (4 variações):** quadros de vídeo vertical com pessoa real. A **legenda** é uma pílula de cantos arredondados no terço inferior, em Google Sans Flex: lavanda com texto Midnight Ink, Midnight Ink com texto branco, Creative Violet com texto branco e Honey Yellow com texto Midnight Ink. Fundos de foto: cenário real ou degradê da marca (violeta, rosa, azul). A cor da legenda combina com o clima da foto e respeita o contraste.
- **`event-stage-partner-summit`:** o branding num palco. O telão é **claro** (branco com manchas de degradê desfocadas nas bordas, rosa, azul e amarelo, e pontilhado do sinal). Logo "alaio Partners" sem cápsula no topo; título "#Partner" em Midnight Ink e "Summit 2027" com **degradê de violeta para rosa dentro das letras** (aqui sobre fundo claro, uma exceção ao que vimos em fundo escuro, por ser peça de grande formato); avatares redondos com cursores. Iluminação do palco em violeta e azul.
- Regra: o degradê dentro do texto aparece em fundo escuro e em telão grande; em interfaces pequenas no tema claro, manter títulos em Midnight Ink com uma palavra em Creative Violet.

### Lote 9 (salvo): crachás e selos de nível de parceiro
- **`badges/partner-level-bronze|silver|gold.png`:** selos horizontais do **nível de parceiro**. Pílula de cantos arredondados com o logo "alaio" colorido à esquerda e, à direita, um bloco de cor do nível com o texto "Alaio Partner" e o nome do nível. **Bronze** em tom cobre/laranja claro, **Silver** em cinza prateado, **Gold** em amarelo-dourado. Texto em Midnight Ink. São os níveis do programa (Bronze na entrada, Silver, Gold).
  - **Uso no app:** o nível de parceiro no topo (hoje o chip "Bronze") pode virar este selo quando a API de nível chegar.
- **`reference/examples/event-badge-lanyard` e `event-badges-people`:** crachá de evento (Partner Summit 2027). Fundo branco com manchas de degradê desfocadas nos cantos e pontilhado; logo "alaio Partners" no topo; nome em duas linhas (primeiro nome em Midnight Ink, sobrenome em Creative Violet); etiquetas em pílula com degradê ("#Speaker", "Gold partner"); cordão em violeta. Fotos de pessoas segurando os crachás.

### Lote 10 (salvo em `badges/`): mais selos
- **`partner-level-platinum.png`:** o nível **Platinum** (bloco lavanda/prata). Níveis do programa: Bronze, Silver, Gold, **Platinum**.
- **`authorized-training-provider.png`:** selo "Authorized Training Provider" (pílula com bloco em degradê violeta) para parceiros autorizados a treinar.
- **`square-bronze|silver|gold.png`:** versão **quadrada** dos selos: cartão branco de cantos arredondados com **borda na cor do nível** (cobre, prata, dourado), o sinal do alaio em degradê grande, nome do nível em Midnight Ink e "Alaio Partner" em tom menor. Servem para avatar/perfil e espaços pequenos.

### Lote 11 (salvo em `badges/`): selos quadrados completos e ícones
- **`square-platinum.png`** e **`square-training-provider.png`:** completam o conjunto quadrado (Bronze, Silver, Gold, Platinum e Training Provider). O Platinum tem borda lavanda; o Training Provider tem borda violeta e o texto "Authorized Training Provider".
- **`icon-bronze|silver|gold.png`:** versão **só ícone** (sem texto): cartão branco de borda na cor do nível com o sinal do alaio. Servem para espaços minúsculos (avatar, lista, ao lado do nome). **Faltam os arquivos** `icon-platinum` (borda lavanda) e `icon-training-provider` (borda violeta): vistos na conversa, mas não chegaram ao ambiente; reenviar como anexo.

## Páginas ainda marcadas "em breve" no brandbook
Geral, Copywriting, Motion design.

## Como o app usa a marca (decisões do projeto)
- Tema claro é o padrão; escuro opcional; automático (escuro à noite ou se o navegador pedir). Layout "Spotlight" (opção C).
- Logo no topo: `logos/alaio-fast-start-horizontal-*.svg` (claro/escuro).
- Assistente: avatar do Axis amigável; mensagens do usuário em violeta com texto branco.
- Tratamento formal em alemão (Sie) e polonês (Pan/Pani); informal neutro em espanhol (tú).

## Como o app aplica a marca (atualizado)
- **Cartões de lição:** uma cor de ferramenta por lição (CRM, AI, Tasks, Collaboration, E-commerce). A **revisão final é bronze**: cor `#E39A62` com brilho `#F2C9AA`, **derivada do selo Bronze** (não é cor oficial do brandbook; sugestão nossa, validar com o time de marca).
- **Topo:** logo Fast Start + selo quadrado do nível do parceiro (`badges/square-*`). Se o nível não vier da API, assume Bronze.
- **Início:** tiles de números (coral, violeta, amarelo, tinta), cartão do gerente no formato do cartão de palestrante (azul CRM, círculo laranja, pílulas amarelas, pontilhado), degraus trapezoidais do Journey Map para os 90 dias, ponto final colorido nos títulos.
- **Lições em partes:** cartões de parte com aba (forma de pasta), número leve "01.", foto ou motivo gráfico por parte, badges de nível na parte "Levels and benefits". O check final (fundo Midnight Ink com pontilhado e degradê) só abre depois de todas as partes.
- Versão no rodapé: `Alaio Fast Start • vN • dd/mm/aaaa` (N = número de commits no momento do deploy).

## Referências salvas
- `reference/pages/`: páginas do brandbook (ferramentas, ilustrações, soluções visuais de parceiros, padrões, conceito visual, logo Alaio Partners).
- `reference/viewer/`: código do visualizador do brandbook (estrutura de páginas em `brandbook.config.js`).
- Páginas vistas durante a conversa mas **não salvas como arquivo**: cores, tipografia, logo, logo e fundo, variações inadmissíveis, monocromática, gradiente, co-branding, CRM, E-commerce, HR & Automation, AI Assistants, Collaboration, Tasks, Alaio Partners, materiais de marca, telas de produto, combinações de cores. Reenvie se precisar do original.

## Layout atual: "Aurora" (escolhido pela equipe; `public/css/skins.css`, ativo em todas as páginas)
Base Soft Cloud (claro) ou Midnight Ink (escuro) com brilhos de degradê nas bordas. **Um momento forte por tela:** hero e faixa das lições em degradê da marca (Friendly Purple → Creative Violet, brilho Honey Yellow e rosa; a cor da ferramenta vira o brilho no canto inferior da faixa da lição). Cartões brancos de cantos grandes (28px); cartões das lições com círculo translúcido na cor da ferramenta; tiles com brilho suave da cor; cartão do gerente em Friendly Purple (foto sobre Honey Yellow); bloco "Pergunte ao Alaio AI" em Midnight Ink. Botão principal Creative Violet (claro) ou Honey Yellow (escuro). Superfícies do escuro são misturas de Midnight Ink com branco (não oficiais). Logo e ícones nunca recoloridos.
