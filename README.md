# Alaio Fast Start

LMS de onboarding para novos parceiros Alaio (Bitrix24), aberto dentro do partner portal.

## Rodar localmente
```bash
npm install
AUTH_MODE=dev npm start      # http://localhost:3000, usuário fictício
npm test
```

## Variáveis de ambiente
| Variável | Para quê |
|---|---|
| `AUTH_MODE` | `bitrix` (padrão, produção) ou `dev` (usuário fictício, nunca em produção) |
| `SESSION_SECRET` | Segredo para assinar as sessões (obrigatório em produção) |
| `ALLOWED_PORTALS` | Domínios de portal aceitos no login (padrão `partnerportal.bitrix24.com`) |
| `DATA_DIR` | Pasta do progresso dos usuários (padrão `./data`) |
| `FRAME_ANCESTORS` | Origens que podem incorporar o app em iframe |
| `PORT` | Porta HTTP |

Segredos ficam só no ambiente, nunca no git.

## Estrutura
- `server.js` rotas e segurança; `lib/course.js` regras (bloqueio em sequência, checklist, XP) com testes
- `content/<idioma>/` conteúdo e textos de interface por idioma (cai para `en` se faltar)
- `public/` app (JS puro, sem build), `public/assets/brand` logos, `public/assets/fonts` Inter
- `tools/extract-draft.mjs` extraiu o conteúdo do rascunho V12 (uso único)

## Pendências
- Login real no partner portal (aguarda confirmação do handshake de OAuth/placement)
- API de empresa e nível de parceiro
- Assistente de IA e explicações do checklist (FAQ + Helpdesk): `POST /api/assistant` responde 503 até ser configurado
- Traduções: hoje só `en` e `pt-BR` têm textos de interface; lições só em `en`
- Tema: padrão automático (escuro se o navegador pedir escuro ou entre 19h e 6h no fuso do navegador, senão claro); botão no topo alterna Automático/Claro/Escuro e lembra a escolha
- Links do FAQ ainda em português: ver `content/pending-links.md`
- Fontes: Google Sans Flex e Noto Sans carregam do Google Fonts; Inter `latin-ext` ainda não está local
- Logo "alaio Partners" (SVG)
