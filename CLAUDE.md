# Alaio Fast Start

LMS de onboarding para novos parceiros Alaio (Bitrix24), aberto no partner portal. Node.js + Express, front em JS puro (sem build), publicado no VibeCode (servidor Black Hole).

## Leia antes de mexer na interface
`brand/README.md` guarda as regras do brandbook (cores, tipografia, logo, ilustração) e o que já foi decidido. **Quando o time enviar material de marca novo, salve em `brand/` e atualize esse README.**

## Comandos
- `AUTH_MODE=dev npm start` (porta 3000, usuário fictício). `npm test` (precisa passar antes de publicar).
- Publicar: `python3 tools/deploy.py "<changelog>"` (lê `VIBE_API_KEY`, `FAQ_SOURCE_APP_ID`, `FAQ_SOURCE_KEY` do ambiente; nada de segredo vai para o git). Faça o commit antes: o carimbo de versão no rodapé usa o commit.
- Servidor: id `396156f8-e8a9-4d2d-b829-adc0ab4b9864`; endereço público `https://fast-start.vibecode.bitrix24.com` (também `app-ff39fc276943…`). Acesso: ver README (visitantes sem login entram como `guest`).

## Arquitetura
- `server.js` rotas e segurança; `lib/course.js` regras (bloqueio em sequência, checklist, XP); `lib/faq.js` base do FAQ (busca BM25 + embeddings); `lib/assistant.js` + `lib/ai.js` + `lib/helpdesk.js` assistente de IA; `lib/auth.js` login via cabeçalhos `X-Vibe-*` do Gateway.
- `content/<idioma>/` textos (en, de, es, pt-BR, pl); `public/` app; dados em `/opt/data` no servidor (fora do código).
- Idiomas: só EN, DE, ES, PL, PT-BR (os do FAQ). Interface traduzida nos cinco; lições só em inglês. Alemão e polonês sempre formais.

## Variáveis de ambiente (nomes; valores só no ambiente)
`AUTH_MODE`, `SESSION_SECRET`, `DATA_DIR`, `AI_API_KEY` (hoje a chave pessoal do dono; ideal trocar por chave só com `vibe:ai`), `FAQ_SOURCE_APP_ID`, `FAQ_SOURCE_KEY`, `WEB_SEARCH_KEY` (opcional, Brave Search API: resultados da web no assistente).

## Lições
Cada lição é cortada em partes (`parts` em `content/<idioma>/lessons.json`, com `sec` = índices das seções). O progresso guarda as partes abertas; o check só abre com todas lidas, isto é, rolada até o fim (`lib/course.js`, `POST .../parts/:i/read`). Administrador (`X-Vibe-User-Role=ADMIN`) tem botão para zerar o próprio progresso (`POST /api/reset`).

## Quiz de autoavaliação
Lição 2, última parte. `content/en/quiz.json` (20 perguntas, pesos 1/0,5/0/0), `lib/quiz.js` (níveis Cold Boot, Sandbox, Power User, System Architect, Root Access; nota e lista "onde estudar" no servidor), rotas `GET/POST /api/quiz`.

## Assistente
Só responde sobre Alaio/Bitrix24/parceiros (campo `onTopic`); lê artigos do Helpdesk e os cita; links de YouTube/web sempre, resultados de web só com `WEB_SEARCH_KEY`.

## Revisão e badges
`REVISAO.md` tem o checklist de revisão por página e a lista dos 10 badges com o que falta (APIs). Badges definidos em `BADGES` no `public/js/app.js`.

## Pendências conhecidas
Foto/empresa/nível do parceiro (API a receber); links das lições ainda no FAQ em português (`content/pending-links.md`); lições traduzidas; Inter latin-ext, Google Sans Flex e Noto Sans locais; logo "alaio Partners" em SVG; rosto do Axis em alta resolução.
