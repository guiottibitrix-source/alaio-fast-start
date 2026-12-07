# Checklist de revisão (páginas do curso)

Marque conforme as telas forem revisadas. Estado: [x] feito e publicado · [ ] pendente de revisão.

## Páginas
- [~] **Home** — rodadas 1 e 2 aplicadas (saudação, título e 90 dias que mudam ao concluir, tile de badges, progresso nos cartões, detalhes de cada badge ao clicar, atalho do assistente, equipe, mentores e links úteis). Aguardando revisão.
- [~] Lição 1: Welcome (6 partes + check) — rodada 1 aplicada (cartões de parte sem aba e com borda escura, cabeçalho só com o número, gráfico all-in-one, imagem de transição Bitrix24 para Alaio, check só na última parte); rodada 3: novo layout de blocos (painéis divididos com imagem alternando, listas com check, mini-cartões quando há "Título: texto", dica em aviso colorido) aplicado a todas as lições; rodada 2: cartões das partes opção A (sólidos, abaixo da faixa, atual em Midnight Ink), gráficos dentro dos blocos, imagem vertical de transição, imagem "61%" no cabeçalho da parte 1. Aguardando revisão.
- [ ] Lição 2: What you sell (5 partes + check; a 5ª é o quiz de autoavaliação, em `content/en/quiz.json`)
- [ ] Lição 3: How you earn (4 partes + check)
- [ ] Lição 4: Selling in practice (4 partes + check)
- [ ] Lição 5: First steps (5 partes + check)
- [ ] Revisão final (bronze) e tela de recompensa
- [ ] Assistente de IA (janela, respostas, "Não está claro")
- [ ] Tema escuro (todas as telas)
- [ ] Celular
- [ ] Idiomas (EN, DE, ES, PL, PT-BR)

## 10 badges (nomes sugeridos; ícones de traço com degradê da marca)
| # | Nome (EN) | Como ganha | Nível | Estado |
|---|---|---|---|---|
| 1 | Lightning Start | Concluir o curso em até 24h após ser aceito no programa | Platinum | falta data de aceite (API) |
| 2-6 | Insider, Pitch Master, Rule Keeper, Deal Closer, Launch Pilot | Lição concluída + links abertos (regra abaixo) | Bronze a Platinum | **ativo** |
| 7 | Forecaster | Enviar ao gerente uma previsão de vendas de cliente | Platinum | falta criar o formulário e a API |
| 8 | Portal Pioneer | Fazer login no portal do parceiro | Bronze | falta API de login |
| 9 | Profile Pro | Completar o perfil no painel e no portal | Silver | falta API de perfil |
| 10 | Graduate | Confirmar a revisão final | Gold | ativo |

### Regra dos badges de lição (implementada em `lib/course.js`)
- **Parte lida:** o fim da parte foi rolado até aparecer na tela (o cliente avisa o servidor). Progresso antigo pela regra de 10 s continua valendo. O check final só abre com **todas** as partes lidas.
- **Link válido:** clique em um link da lição (texto ou "Links and resources") **depois** que a parte onde ele está foi lida. Links repetidos contam uma vez; só entram os `http(s)` do conteúdo da lição.
- **Peso:** link essencial vale 2, de apoio vale 1. Essenciais (heurística): Store, Portal, PDF e Profile nos recursos, e endereços com policy, level, bronze, silver, gold ou pricing. Lição 1: 6 links (2 essenciais); 2: 13 (1); 3: 14 (2); 4: 24 (5); 5: 8 (3).
- **Selos:** Bronze = lição concluída. Silver = + mínimo de links (30% do total, ao menos 3). Gold = + todos os essenciais e 80% do peso. Platinum = todos os links.
- O selo **só sobe**, nunca desce. A lista de essenciais pode ser ajustada (revisar com o time).

## Parte 3 da lição 1 (Who trusts us)
- Foto do Partner Growth Contest no cabeçalho, com "Bitrix24" dos dois painéis legíveis trocado por Alaio (original e versão editada em `brand/reference/examples/`). Os textos pequenos nos cordões dos crachás não foram alterados.
- Muro de 11 logos de clientes (links reais para as histórias do site), 6 badges de prêmios (G2, Capterra, Software Advice) e histórias em formato de conversa.
- Pendente: links dos nomes citados (KPMG, GIGroup, Acrelec, FRoSTA, Asia Commercial Bank etc.), que não estão na página de testimonials.

## Perguntas para refazer dentro das lições
- Quais links são "essenciais" (hoje é heurística)?
- Parte curta que cabe na tela: aceitar movimento do mouse como interação?

## A fazer (depende de APIs ou decisões)
- Revisar com o time quais links são essenciais (hoje é uma heurística).
- Data de aceite no programa (para o badge Lightning Start).
- Formulário "Previsão de vendas" numa lição (sugestão: lição 5, parte "First steps"), com resumo enviado ao gerente.
- API de login e de perfil do portal (badges Portal Pioneer e Profile Pro; também foto, empresa e nível).
- Ícones Platinum e Training Provider (selo pequeno) e SVG dos selos.


## Playbook (lição 1, parte 4)
- Textos em `playbook/text_<idioma>.py` (EN, PT, DE, ES, PL); `python3 playbook/check.py` valida paridade.
- Dados de mercado em `playbook/market.py` (só valores com fonte; † fonte única; n/d sem fonte). Pesquisa local fraca: coletar cotações reais dos parceiros por país.
- Gerar: `python3 playbook/build.py <pasta>` e `NODE_PATH=/opt/node-tools/node_modules node playbook/render.cjs <pasta>`; copiar os PDFs para `public/downloads/`. Também gera `content/<idioma>/playbook.json` (resumo no app).
- Afirmação não verificada vinda do PDF original: parceiros poloneses publicam PLN 230–420/h.
