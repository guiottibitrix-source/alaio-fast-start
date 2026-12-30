# Análise do protótipo do time de design (`alaio-partners-lms.html`)

Foco: parte técnica e conteúdo do curso, comparado com o que já temos no Alaio Fast Start. O visual ficou de fora, como você pediu.

**Como foi feito.** Li o código inteiro do arquivo (HTML, CSS e os ~1.650 linhas de JS, sem as 126 imagens em base64) e extraí os dados das lições executando o JS. Comparei com o repositório: `content/en/*.json`, `lib/course.js`, `lib/store.js`, `REVISAO.md`, `CLAUDE.md`.
**O que não fiz.** Não percorri todas as telas num navegador e não validei os fatos de negócio contra fontes oficiais. Onde algo é inferência minha, está escrito.

---

## 1. Resumo

1. É um **protótipo de interface, não uma base de código**. Nada é salvo (o estado fica em memória), não há servidor, a IA é roteirizada e vários botões abrem o aviso "isn't designed yet".
2. O **formato de lição é bom e vale adotar**: uma ideia por tela, teoria à esquerda e prática à direita, blocos reutilizáveis, telas de "agora você sabe…". É mais didático que nossas seções longas.
3. O **escopo é muito maior que o nosso**. Eles desenharam uma plataforma de vários cursos (9), com XP, níveis, desafios semanais, gráficos de progresso, guias, chat com o gerente e login. Quase tudo isso exige backend, dados e integrações que ainda não existem.
4. O protótipo **perdeu ou simplificou partes do que já decidimos**: lição 5, revisão final (confirmar 8 regras e liberar os 20%), checklist de cada lição, links e selos, os 10 badges, o quiz de 20 perguntas com níveis, a calculadora real, o ecossistema interativo e o assistente real com FAQ e Helpdesk.
5. Há **números e promessas que precisam de confirmação antes de ir ao ar** (ver seção 5). O mais concreto: a economia de "$2,388 por ano" usa o preço mensal do Standard Vibe+, não o anual.
6. **Recomendação:** adotar o formato das lições e a casca visual agora, portar o conteúdo para o nosso JSON multilíngue e deixar a camada de gamificação e os cursos extras para uma fase 2, depois de decidir as perguntas da seção 7.

---

## 2. O que o arquivo é, tecnicamente

| Item | Situação |
|---|---|
| Tamanho | 9,3 MB num único HTML. 126 imagens em base64 (~6,6 MB) e 62 delas são páginas de guias. Em produção precisam ser arquivos separados, com cache e carregamento sob demanda. |
| Estado | Objeto `s` em memória. Recarregar a página zera tudo. Os "learners" (novo, meio, concluído) são três estados fixos de demonstração. |
| Código | JS puro, sem build, com variáveis globais (`window.LMS`, `BK`, `L1…L3`). Combina com a nossa arquitetura, então o aproveitamento é viável. |
| Conteúdo | Dentro de arquivos JS, só em inglês. O nosso fica em `content/<idioma>/*.json`, que é o que permite traduzir para 5 idiomas. |
| Segurança | Usa `innerHTML` com função de escape, mas ela **não escapa aspas simples**. Os cursos "importados palavra por palavra" entram como HTML cru (`raw`). Precisam de revisão ou sanitização antes de entrar. |
| Acessibilidade | Pontos fortes: `aria-*`, foco gerenciado, `prefers-reduced-motion`, botões reais. Vale manter. |
| Pendências | A lição 5 "isn't designed yet". Os cursos Playbook, Vendor Leads, Partner Growth e Promote Alaio não abrem (só estão `OPEN` Fast Start, Vibecode for Partners e 3 cursos importados). Download de certificado e "skills check" também não existem. |

---

## 3. O que está muito bom (e dá para reaproveitar)

- **Kit de blocos** (`BK`): texto, lista, dica, erro comum, duas colunas, números grandes, barras, fórmula, linha do tempo, níveis, histórias, pessoas… Cada lição vira dados estruturados em vez de HTML solto. Isso melhora tradução, consistência visual e revisão. **Sugiro adotar como esquema do nosso `lessons.json`.**
- **Práticas interativas:** ordenar, quiz, certo/errado, calculadora com meta, simulação do carrinho e do checkout (lição 4), role-play com cliente. A simulação do carrinho × checkout ataca direto a dúvida "não vejo meu desconto".
- **Tela "Agora você sabe…"** ao fim de cada lição, com 3 competências. Melhor que o nosso toast.
- **Menu de idiomas** já com os 5 que usamos (EN, DE, ES, PT, PL).
- **Tom dos textos:** curto, direto, com exemplos concretos ("fale a frase em voz alta, leva seis segundos"). Combina com o que queremos.
- **Ordem de venda na lição 4** (o cliente paga antes de você comprar; a conta é sempre do cliente) está clara e correta.

---

## 4. Conteúdo: o que falta ou mudou em relação ao nosso curso

### 4.1 Faltando por completo

| # | Item | Impacto |
|---|---|---|
| C1 | **Lição 5** (semana 1, perfil no Partner Portal, FAQ ou Helpdesk, 90 dias, onde pedir ajuda, mentores e ATP, acompanhar novidades, próximo curso). O protótipo só tem os nomes das partes e um aviso de que não foi desenhada. | Alto. É a lição que fecha o onboarding. |
| C2 | **Revisão final** (confirmar as 8 regras, liberar os 20%, recompensa). Existe só o nome e a tela de conclusão. | Alto. É o fluxo que libera o desconto. |
| C3 | **Checklist "I understand…" de cada lição.** Hoje o check só abre com todas as partes lidas. | Alto. É regra nossa. |
| C4 | **Links e recursos por lição**, com rastreio de clique e selos Bronze a Platinum, e os **10 badges**. O protótipo não tem nada disso (só menciona badge do Safe Vibecode). | Alto. Perde-se todo o trabalho já feito. |
| C5 | **Quiz de autoavaliação de 20 perguntas** (pesos 1/0,5/0/0, 5 níveis, lista "where to learn more" com Helpdesk, vídeos e web). Na lição 2 eles puseram **5 perguntas "not graded"**. Na Home aparece uma tarefa "Find your starting point: 20 questions, +30 XP", sem tela correspondente. | Alto. Provavelmente o time não recebeu a especificação. |
| C6 | **Ecossistema interativo de ferramentas** (explorar cada ferramenta) e **calculadora real** da lição 2. A calculadora deles usa dois controles fixos. | Médio. Ver T8 e F1. |
| C7 | **Regionalização:** gerente regional por país e mentores por região (BR, LATAM, EN). O protótipo fixa o Gustavo como gerente de todos e não tem mentores. | Médio. Fora do Brasil, o gerente errado aparece. |
| C8 | **Assistente real** (FAQ, Helpdesk, web, trava de escopo). O "Alaio AI" deles é roteirizado: respostas pré-escritas por tela e regex para escolher o curso. | Alto, mas é fácil de ligar ao que já temos (ver T6). |
| C9 | Trechos da lição 4 que sumiram: "Partner App: when something goes wrong" e a nota regional dos Vendor Leads. Na lição 1: "Where we are" e "Services that grow your business". O Playbook em PDF deixou de ser parte da lição 1 e virou um curso à parte, ainda não aberto. | Médio. Confirmar se foi corte intencional. |

### 4.2 Conteúdo novo que eles criaram

- **Vibecode for Partners:** 6 lições (~6.800 palavras), "versão curta" dos três cursos reais. Os três originais também estão no protótipo, importados **palavra por palavra** (~16.300 palavras). Resultado: o mesmo assunto em dois formatos para manter e traduzir. O próprio protótipo esconde a versão curta até alguém começá-la, o que sugere dúvida.
- **Catálogo com 4 cursos que não existem** (Partner Services Playbook como curso de 6 lições, Vendor Leads Guide, Partner Growth, Promote Alaio), com duração, público e "o que você ganha" inventados. Ver seção 5.
- **Guias** (biblioteca de materiais, inclusive "Alaio vs. Kommo — só para você, não envie a clientes").
- **Certificado** com nome e data.

### 4.3 Estimativa de tradução

Fast Start no protótipo (lições 1 a 4) ≈ 5.900 palavras, mais a lição 5 e a revisão final, que ainda não existem; Vibecode for Partners ≈ 6.800; cursos importados ≈ 16.300. Para DE, ES, PL e PT-BR (alemão e polonês formais) o curso completo é ~28 mil palavras × 4 idiomas. Só o Fast Start é uma fração disso.

---

## 5. Números e promessas para confirmar antes de publicar

| # | Observação | Por quê |
|---|---|---|
| F1 | A economia "$10,800 vs $2,388 = $8,412" usa **$2,388 = $199 × 12**, o preço mensal do Standard Vibe+. Na nossa tabela (`content/shared.json`), o anual é **$120/mês = $1.440/ano**. | A conta está inconsistente com a página de preços e com o nosso "annual saves up to 40%". Além disso, o plano fica fixo em $2.388 de 5 a 50 pessoas, mas com 5 pessoas o certo seria Basic. |
| F2 | **"What you can earn in a year"** (1, 3, 5 ou 10 clientes) multiplica **$200 + $1.500 de serviços por cliente = $1.700**. | É uma projeção de ganho. Precisa estar rotulada como exemplo ilustrativo (e talvez revisada pelo jurídico). O valor de serviços é premissa, não dado. |
| F3 | **"Partner Growth é necessário para Silver"**, "180 min", "A certificate you need for Silver", "Vendor Leads Guide 20 min", "Promote Alaio 25 min". | São afirmações do programa. Validar com a Anna (Head of Partner Development). |
| F4 | **"Seu desconto de 20% está aberto"** ao terminar o curso. | Se o desconto não for liberado de verdade no Partner Store/Portal, a tela promete algo que não acontece. Precisa de integração real (ver T3). |
| F5 | **Nível de XP com os mesmos nomes do quiz** (Cold Boot, Sandbox, Power User, System Architect, Root Access), em limiares 150/400/700/1000 XP. | Nome igual para duas coisas diferentes (conhecimento × engajamento). Gera confusão. |
| F6 | **XP:** 50 por lição, 10 por acerto, 20 por revisão, 30 pelo quiz, 10 a 50 por tarefa. Hoje o nosso é 100 por lição e 100 pela revisão final. | Precisa de um modelo único, com limites contra repetição (ver T2). |
| F7 | **"Learning time"** na página de progresso = XP × 0,75. As **"Skills"** (5 barras) são porcentagens fixas por cenário de demonstração. | Não são dados reais. Se forem mostrados assim, enganam. Ou se mede de verdade, ou sai. |
| F8 | Mentores, gerente, "Book a time" e "Call" (chamada simulada). | Precisam de destino real (agenda, canal). Ver T3. |

---

## 6. Técnico: o que precisa existir para isso virar produto

| # | Tema | Situação hoje | O que falta |
|---|---|---|---|
| T1 | **Persistência** | `lib/store.js`: um JSON por usuário em `progress.json`, escrita atômica. Já foi pensado para trocar por banco. | O protótipo precisa de **histórico de eventos** (data, tipo, XP) para gráficos semanais/mensais/anuais, "dias de estudo" e "de onde vieram os pontos". Um JSON único não escala para isso. Sugiro um log de eventos (SQLite ou o banco do VibeCode; confirmar qual está disponível). |
| T2 | **Regras de XP** | `lib/course.js` puro e testado (100/lição + 100 final). | Definir XP, limites por dia e por lição repetida (hoje o protótipo deixa ligar e desligar tarefas e ganhar de novo), e **calcular no servidor**. O cliente não deveria decidir o XP. |
| T3 | **Integrações do Partner Portal** | Nome, empresa, foto e nível ainda aguardam a API. | O protótipo supõe: nome e empresa editáveis, nível (Bronze), documentos verificados, NFR ativado, desconto liberado. Esses itens ("Upload your company documents +40 XP") são **checkboxes que o aluno liga sozinho**. Devem vir do Portal, senão qualquer um ganha XP sem fazer. |
| T4 | **Login** | Gateway `X-Vibe-*`, visitante sem login entra como `guest`. | O protótipo desenha **e-mail e senha, "esqueci a senha" e enviar link**. Isso não deve existir: o acesso é pelo Partner Portal. Manter só "Continue with Partner Portal" ou nada. Nome e empresa vindos do portal não devem ser editáveis no app. |
| T5 | **Notificações** | Não há. | "Learning reminders" e "News about courses" exigem envio de e-mail, consentimento (LGPD/GDPR, relevante para DE e PL) e agendamento. Cortar ou planejar à parte. |
| T6 | **IA** | `lib/assistant.js` com FAQ, Helpdesk, web e trava de escopo; limites 12/min por usuário. | Os botões "Explain it simply" e as perguntas sugeridas por tela se encaixam no modo `explain` que já existe. Se **cada tela** tiver IA ao vivo, o custo e o limite de taxa mudam. O role-play deve continuar **roteirizado** (é previsível), com texto livre avaliado pelo modelo só como extra. |
| T7 | **Certificado** | Não existe. | Gerar PDF/imagem com nome, data e um identificador verificável; decidir se é emitido só ao terminar a revisão final. Hoje a data "December 2026" é fixa. |
| T8 | **Calculadora** | Nossa lição 2 usa preços reais por ferramenta e plano (`shared.json`). | Manter a nossa e **copiar só a ideia da meta** ("achar $10.000 de economia"), que engaja. |
| T9 | **Regra de leitura** | Parte lida = rolou até o fim. | Telas curtas cabem no viewport, então "rolar até o fim" vira automático. Proposta: tela lida = clicou em Próximo (ou ficou visível) e o selo de link continua valendo "depois da parte lida". Prática com resposta obrigatória trava o avanço; confirmar que isso é desejado. |
| T10 | **Revisão espaçada** ("Repeat 5 tricky cards") | Não temos. | Precisa guardar, por aluno, as perguntas erradas e uma fila de revisão. É uma funcionalidade nova. |
| T11 | **Conteúdo em dados** | JSON por idioma com paridade checada. | Converter as lições do protótipo para o esquema de blocos em JSON, com chaves por idioma, e um teste de paridade (como já fazemos no playbook). |
| T12 | **Testes** | 27 passando. | Cada regra nova (XP, limites, eventos, bloqueio) precisa de teste antes de publicar, como já é nossa regra. |

---

## 7. Decisões que dependem de você (para fechar antes do russo)

1. **Escopo da primeira entrega.** Minha sugestão: só o Fast Start (lições 1 a 5 + revisão final) no novo formato, com a casca visual do protótipo. Home e Progress simplificados. Os outros cursos, Guides, desafios semanais e chat com o gerente ficam para a fase 2. OK?
2. **Quiz.** Manter o nosso de 20 perguntas na lição 2 e deixar a verificação de 5 perguntas do protótipo como fechamento da lição? Ou usar o quiz de 20 como "ponto de partida" na Home, como o protótipo sugere? Os dois cabem juntos: ponto de partida no início e o mesmo quiz no fim mostra a evolução.
3. **XP e níveis.** 50 ou 100 por lição? Os níveis por XP mantêm os nomes do quiz ou ganham outros (a sugestão é renomear um dos dois)?
4. **Checklist, links e badges** continuam como estão (recomendo, por já estarem prontos e testados). O time de design precisa desenhar onde aparecem no formato de telas.
5. **Vibecode for Partners × três cursos originais.** Manter os dois formatos ou escolher um? (Dobra a manutenção e a tradução.)
6. **Catálogo.** Mostrar só os cursos que existem? Os 4 "fantasmas" com promessas inventadas me parecem um risco.
7. **Login com senha:** confirmar que sai.
8. **Projeção de ganhos (F2):** manter com aviso de "exemplo", ou tirar?

## 8. Perguntas para o time de design (versão para o russo)

- A lição 5 e a revisão final estão previstas? Para quando?
- Receberam a especificação do quiz de 20 perguntas, dos 10 badges, do checklist e dos links por lição? Onde entram no novo formato?
- De onde vem o número $2.388 (F1) e a projeção de $1.700 por cliente (F2)? Qual é a fonte?
- Quem validou os cursos novos do catálogo (Partner Growth 180 min, Vendor Leads 20 min, Promote Alaio 25 min)?
- O que define o nível por XP, as barras de "Skills" e o "Learning time"? Hoje são valores fixos ou derivados do XP.
- Os cursos importados (`raw HTML`) têm autorização e versão em outros idiomas?
- O gerente exibido (Gustavo) é de todos, ou deve mudar por região?

## 9. Próximos passos sugeridos

1. Você confirma as decisões da seção 7 (ou ajusta).
2. Eu converto as lições 1 a 4 do protótipo para o nosso esquema de blocos, reaproveitando os textos que já temos nas lições 1 a 5 e o que falta (checklist, links, ecossistema).
3. Montamos a lição 5 e a revisão final no novo formato (ainda não existem no protótipo).
4. Passamos esta análise (e as perguntas da seção 8) para o russo e enviamos ao time.
