# Overcode

Site da Overcode: Samuel, George, Nicollas e Mayk. Conceito de IDE/terminal: o site "compila" ao vivo.

Stack: Next.js 16 (App Router) · GSAP + ScrollTrigger · Lenis · fontes Sora, Inter e JetBrains Mono (self-hosted via Fontsource).

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de produção
```

## Publicar na Vercel

1. Suba a pasta para um repositório no GitHub.
2. Na Vercel: **Add New → Project → importar o repositório**. Não precisa configurar nada.
3. Em **Settings → Domains**, troque o subdomínio para `overcode.vercel.app` (se estiver livre).

## Antes de publicar

Tudo que é conteúdo fica em `lib/data.ts`:

- `site.whatsapp`: **trocar pelo número real** (só números, com 55 + DDD). É ele que o briefing usa.
- `team`: a foto do Mayk vai em `public/team/mayk.jpg`, depois é só descomentar a linha `photo` dele.
- A foto do George (`public/team/george.jpg`) tem só 168 px. Vale trocar por uma maior.
- `projects`: para adicionar um projeto, copie um item e ajuste. O campo `image` é opcional: sem imagem, o preview vira um cartão de código.

## O que tem na home

| Parte | Arquivo | O que faz |
|---|---|---|
| Loader | `components/Loader.tsx` | `npx overcode deploy` + desenho do logo. Roda só na primeira visita da sessão. |
| Nav | `components/Nav.tsx` | Abas de arquivo que acompanham a seção; menu em tela cheia no celular. |
| Hero | `components/Hero.tsx` | Editor ao vivo: arraste os números (size, weight, tracking) e o título re-renderiza. O cursor "george" faz a demonstração. |
| Manifesto | `components/Manifesto.tsx` | `diff` template × Overcode, amarrado ao scroll. |
| Serviços | `components/Services.tsx` | Seção fixa: cada frente "roda" no terminal com o dono dela. |
| Projetos | `components/Projects.tsx` | `git log` com filtro e preview que segue o mouse. |
| Números | `components/Stats.tsx` | Contadores, todos calculados a partir dos dados reais. |
| Equipe | `components/Team.tsx` | Foto P&B que ganha cor no hover (no celular, ao entrar na tela). |
| Contato | `components/Contact.tsx` | Briefing em 4 passos que abre o WhatsApp com tudo escrito. |
| Barra de status | `components/StatusBar.tsx` | Linha/coluna do mouse, % de scroll, relógio de Parnaíba. |
| ⌘K | `components/CommandPalette.tsx` | Paleta de comandos (Ctrl/⌘ + K). |
| Inspecionar | `components/Inspect.tsx` | Tecla **I**: destaca qualquer elemento com tag e tamanho, estilo DevTools. |
| 404 | `app/not-found.tsx` | Erro de "compilação" com link de volta. |

Acessibilidade: `prefers-reduced-motion` desliga loader, Lenis e animações de scroll; os números do hero aceitam setas do teclado.
