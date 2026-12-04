# Overcode

Site da Overcode: Samuel, George, Nicollas e Mayk. Conceito de IDE/terminal: o site "compila" ao vivo.

Stack: Next.js 16 (App Router) · GSAP + ScrollTrigger · Lenis · fontes Sora, Inter e JetBrains Mono (self-hosted via Fontsource).

## Rodar no seu computador

Precisa do Node.js 20 ou mais novo (`node -v` no terminal pra conferir).

```bash
cd Documents/Projetos/overcode
npm install      # só na primeira vez (baixa as dependências)
npm run dev      # abre em http://localhost:3000
```

Pra parar o servidor: `Ctrl + C` no terminal. Dica: o loader só aparece uma vez por aba; pra ver de novo, abra
a paleta (`Ctrl + K`) e escolha **Rever a abertura**.

## Publicar na Vercel

1. Suba a pasta para um repositório no GitHub.
2. Na Vercel: **Add New → Project → importar o repositório**. Não precisa configurar nada.
3. Em **Settings → Domains**, troque o subdomínio para `overcode.vercel.app` (se estiver livre).

## Antes de publicar

Tudo que é conteúdo fica em `lib/data.ts`:

- `site.whatsapp`: número do WhatsApp (já configurado com o do Samuel). É ele que o briefing usa.
- `team`: a foto do Mayk vai em `public/team/mayk.jpg`, depois é só descomentar a linha `photo` dele.
- A foto do George (`public/team/george.jpg`) tem só 168 px. Vale trocar por uma maior.
- `projects`: para adicionar um projeto, copie um item e ajuste. O campo `image` é opcional: sem imagem, o preview vira um cartão de código.

## O que tem na home

| Parte | Arquivo | O que faz |
|---|---|---|
| Loader | `components/Loader.tsx` | A palavra overcode em vetor (pontos e alças), moldura de seleção e âncora: arraste pra "dar o deploy" ou espere 3 s. Roda uma vez por sessão. |
| Navbar | `components/Nav.tsx` | Notch central em trapézio (inverte de cor nas seções claras), CTA no canto e mega-menu no botão de grade. |
| Moldura, trilho e cursor | `components/Chrome.tsx` | Site dentro de uma tela com cantos arredondados, trilho de scroll arrastável na direita, cursor em mira com linha/coluna e protetor de tela. |
| Hero | `components/Hero.tsx` | Abertura: o código é digitado, o título nasce sem CSS, o CSS carrega e o cursor "george" ajusta as props. Depois é a sua vez de arrastar os números. |
| Manifesto | `components/Manifesto.tsx` | `diff` template × Overcode, amarrado ao scroll. |
| Serviços | `components/Services.tsx` | Seção fixa: cada frente "roda" no terminal com o dono dela. |
| Projetos | `components/Projects.tsx` + `Marquee.tsx` | Fileira que corre sozinha (hover segura, arrastar acelera) e o `git log` com filtro e preview que segue o mouse. |
| Números | `components/Stats.tsx` | Contadores calculados dos dados reais e o `// TODO` que se risca sozinho. |
| Equipe | `components/Team.tsx` | Foto P&B que ganha cor no hover (no celular, ao entrar na tela). |
| Contato | `components/Contact.tsx` | Briefing em 4 passos que abre o WhatsApp com tudo escrito. |
| Barra de status | `components/StatusBar.tsx` | Linha/coluna do mouse, % de scroll, relógio de Parnaíba. |
| ⌘K | `components/CommandPalette.tsx` | Paleta de comandos (Ctrl/⌘ + K). |
| Inspecionar | `components/Inspect.tsx` | Tecla **I**: destaca qualquer elemento com tag e tamanho, estilo DevTools. |
| Rodapé | `components/Footer.tsx` + `AsciiMark.tsx` | Título que embaralha, símbolo em caracteres que reage ao mouse e o wordmark em 3D. |
| 404 | `app/not-found.tsx` | Erro de "compilação" com link de volta. |

Acessibilidade: `prefers-reduced-motion` desliga loader, Lenis e animações de scroll; os números do hero aceitam setas do teclado.
