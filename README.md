<div align="center">

<img src="docs/banner.svg" alt="Overcode: software sob medida, do primeiro commit ao deploy" width="100%" />

<br />

**Site da Overcode**: um time de quatro devs de Parnaíba (PI) que constrói sites, sistemas, apps, agentes de IA e faz segurança, tudo do zero.

[![Next.js](https://img.shields.io/badge/Next.js-16-05060d?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-05060d?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-05060d?style=flat-square&logo=typescript&logoColor=3178c6)](https://www.typescriptlang.org)
[![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-05060d?style=flat-square&logo=greensock&logoColor=88ce02)](https://gsap.com)
[![Lenis](https://img.shields.io/badge/Lenis-smooth%20scroll-05060d?style=flat-square)](https://lenis.darkroom.engineering)
[![Vercel](https://img.shields.io/badge/no%20ar-Vercel-1747e6?style=flat-square&logo=vercel&logoColor=white)](https://overcode-ten.vercel.app)

### [overcode-ten.vercel.app ↗](https://overcode-ten.vercel.app)

[Conceito](#-conceito) · [Experiência](#-a-experiência) · [Rodar local](#-rodar-local) · [Editar conteúdo](#-editar-conteúdo) · [Estrutura](#-estrutura) · [Deploy](#-deploy) · [Time](#-time)

</div>

---

## ▍ Conceito

A Overcode é um time de devs, então o site se comporta como um **ambiente de desenvolvimento**. Ele abre com um deploy, o hero é um editor ao vivo, os serviços rodam num terminal, os projetos aparecem como `git log` e o contato é um script. Tudo isso fica dentro de uma moldura de "tela", com uma barra de status de IDE no rodapé.

| | |
|---|---|
| **Cores** | Preto `#05060d`, off-white `#ececf1` e um único acento: azul cobalto `#1747e6`, o mesmo do logo |
| **Tipografia** | **Sora** nos títulos, **Inter** no texto corrido e **JetBrains Mono** em tudo que é "sistema" |
| **Formas** | Cantos retos, bordas de 1 px, grid visível e âncoras de seleção |
| **Movimento** | Scroll suave com Lenis e animações amarradas ao scroll com GSAP, que voltam quando você sobe a página |

<div align="center">
<img src="docs/hero.jpg" alt="Hero: editor ao vivo com o título e o painel de props" width="100%" />
</div>

## ▍ A experiência

### Abertura

<img src="docs/loader.jpg" alt="Loader: a palavra overcode em vetor com a moldura de seleção" width="100%" />

1. A palavra **overcode** é desenhada em vetor, mostrando os pontos e as alças das curvas, extraídos da própria fonte.
2. Ela ganha uma **moldura de seleção**. Você arrasta a âncora branca "pra dar o deploy", ou espera 3 s.
3. A moldura cresce até virar a tela do site. A navbar desce, a barra de status sobe e o trilho de scroll entra.
4. **O hero se constrói sozinho**, como num editor com outra pessoa mexendo ao vivo:
   - o cursor do **george** desenha a caixa do título, com âncoras e medidas W × H, e o bloco `<Title>` aparece no código;
   - ele digita o texto no estilo padrão (28 px, peso 400);
   - depois ajusta `size`, `weight` e `tracking` no painel, um de cada vez, até o texto preencher a caixa;
   - desenha a caixa do parágrafo e a dos botões;
   - por fim puxa a âncora pra mostrar que dá pra redimensionar.
5. Depois é a sua vez: **arraste as âncoras** da caixa ou **os números** do painel (ou use as setas). O botão `↺ redefinir` volta ao original.

### "O seu não cabe em template."

<img src="docs/interlude.jpg" alt="Transição: a frase O seu não cabe em template estoura o frame" width="100%" />

Logo depois do hero, a tela fica presa e mostra **"Template cabe em qualquer negócio."** dentro de um frame com âncoras. Conforme você rola, entra **"O seu não cabe em template."**, que cresce até **estourar o frame**:

- ecos da frase em contorno azul ficam recuando atrás dela, como um rastro;
- o frame vira tracejado e aparece o aviso `⚠ o conteúdo é maior que o container`;
- o contador embaixo vai de `CONTAINER 073%` a `188%`, com `overflow: visible`;
- no fim, entra o botão pra iniciar o projeto.

A frase e o arquivo do frame ficam em `app/page.tsx`, nas props do `<Interlude>` (`small`, `big`, `hl`, `cta`).

### Navegação

<img src="docs/navbar.jpg" alt="Navbar em notch com o mega-menu aberto" width="100%" />

- **Navbar em notch**: trapézio central com logo e links, que inverte de cor sobre as seções claras. Abre o mega-menu **ao passar o mouse**: ela fica mais larga e o painel desce.
- **Opções de texto**: no hover, a opção acende e anda pro lado, as vizinhas apagam e o texto se embaralha antes de resolver.
- **CTA no canto** com texto que rola no hover.
- **Trilho de scroll** preso na borda direita da moldura. Dá pra arrastar ou clicar, e ele fica escuro sobre a seção azul. A barra nativa do navegador fica escondida.
- **Cursor de mira**, igual ao do [portfólio do Samuel](https://samuelsousadev.com.br):
  - sobre qualquer coisa clicável, uma **moldura de seleção encaixa no elemento**, com âncoras nos cantos e uma etiqueta do que o clique faz (`ir →`, `abrir ↗`, `whatsapp ↗`, `↔ arraste`), como a dica de link do VS Code;
  - em blocos grandes, vira um quadrado azul;
  - ao clicar e segurar, vira um ponto cheio e solta um pulso.

### Seções

| Seção | Arquivo | O que acontece |
|---|---|---|
| Hero | `components/Hero.tsx` | Editor ao vivo com as props do título que você pode arrastar |
| Transição | `components/Interlude.tsx` | "O seu não cabe em template." estoura o frame (detalhes [acima](#o-seu-não-cabe-em-template)) |
| Manifesto | `components/Manifesto.tsx` | Um `diff` entre "site de template" e "site da Overcode", amarrado ao scroll |
| Serviços | `components/Services.tsx` | "Um time. Cinco frentes.": a seção fica presa na tela e cada frente roda no terminal (`overcode run web`, `sys`…) com o dono dela; o terminal rola junto até a última linha |
| Projetos | `components/Projects.tsx` · `Marquee.tsx` | Fileira de cartões que corre sozinha (hover segura, arrastar acelera) e `git log --oneline` com filtro e preview do print que segue o mouse |
| Números | `components/Stats.tsx` | Contadores tirados dos dados reais e um `// TODO` que se risca sozinho |
| Equipe | `components/Team.tsx` | Fotos P&B que ganham cor e alças de seleção no hover |
| Contato | `components/Contact.tsx` | Briefing em 4 passos que **abre o WhatsApp com tudo escrito**, sem backend |
| Rodapé | `components/Footer.tsx` · `AsciiMark.tsx` | "Seu próximo deploy começa com um oi.", o símbolo em caracteres reagindo ao mouse, colunas de links, o wordmark gigante em 3D e a barra `deploy pendente: o seu` |

<table>
<tr>
<td width="50%"><img src="docs/servicos.jpg" alt="Serviços rodando no terminal" /></td>
<td width="50%"><img src="docs/projetos.jpg" alt="Projetos em git log com o preview do print" /></td>
</tr>
<tr>
<td colspan="2"><img src="docs/footer.jpg" alt="Rodapé com o wordmark em 3D" /></td>
</tr>
</table>

### Atalhos

| Tecla | Ação |
|---|---|
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd> | Paleta de comandos: ir pra uma seção, copiar o e-mail, abrir o WhatsApp, rever a abertura, protetor de tela |
| <kbd>I</kbd> | Modo **inspecionar**, estilo DevTools: tag, classe e tamanho de qualquer elemento |
| <kbd>Enter</kbd> / <kbd>Esc</kbd> | Pula a abertura |
| <kbd>1</kbd>–<kbd>6</kbd> | Escolhe as opções no briefing |
| <kbd>←</kbd> <kbd>→</kbd> | Ajustam os números do hero (com <kbd>Shift</kbd>, de 10 em 10) |

Depois de 60 s parado, entra um **protetor de tela** com o logo quicando.

### Celular

<img src="docs/mobile.jpg" alt="Versão de celular" width="260" align="right" />

- O menu do notch vira uma lista grande de seções, com os contatos embaixo.
- O hero mantém o editor: a caixa do título e o painel de props ficam um embaixo do outro.
- No briefing, cada tópico abre com as opções logo abaixo, fecha quando você responde e já passa pro próximo.
- Hover não existe no toque, então as fotos ganham cor quando entram na tela e a fileira de projetos aceita arrastar pro lado.
- O cursor personalizado só aparece em mouse.
- `prefers-reduced-motion` desliga o loader, o Lenis e as animações de scroll.

<br clear="right" />

## ▍ Rodar local

> Precisa do **Node.js 20+** (`node -v` pra conferir).

```bash
git clone https://github.com/SamuelSousaDEV/overcode.git
cd overcode
npm install        # só na primeira vez
npm run dev        # http://localhost:3000
```

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarregamento automático |
| `npm run build` | Build de produção |
| `npm run start` | Serve o build de produção |
| `STATIC_EXPORT=1 npm run build` | Gera um site estático na pasta `out/` |

> Recarregar a página (<kbd>F5</kbd>, <kbd>Ctrl</kbd> + <kbd>R</kbd> ou <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>R</kbd>) volta pro topo e roda a abertura de novo. Também dá pra rever pela paleta: <kbd>Ctrl</kbd> + <kbd>K</kbd> → **Rever a abertura**.

## ▍ Editar conteúdo

Todo o conteúdo fica em **`lib/data.ts`**, sem precisar mexer nos componentes:

```ts
export const site = {
  whatsapp: "5586981902741",   // usado no briefing e em todos os botões
  email: "samusousadev@zohomail.com",
  // ...
};

export const team = [/* nome, @, função, bio, foto, GitHub */];
export const services = [/* código, título, descrição, tags, dono, etapas */];
export const projects = [/* nome, tipo, descrição, stack, autor, status, link, imagem */];
```

- **Fotos da equipe**: `public/team/<id>.jpg` (proporção 4:5). Sem foto, aparece um monograma.
- **Imagens de projeto**: `public/projects/<slug>.jpg` (16:10). Sem imagem, o preview vira um cartão de código.
- **Cores**: as variáveis ficam no topo de `app/globals.css` (`--accent`, `--accent-ink`, `--bg`, `--paper`…).

## ▍ Estrutura

```
overcode/
├── app/
│   ├── layout.tsx          # fontes, metadados e script que pula o loader em revisitas
│   ├── page.tsx            # monta a home
│   ├── not-found.tsx       # 404 como erro de compilação
│   └── globals.css         # tokens e estilos de todas as seções
├── components/
│   ├── Loader.tsx          # abertura com a palavra em vetor e a âncora
│   ├── Nav.tsx             # navbar em notch + mega-menu
│   ├── Chrome.tsx          # moldura, trilho de scroll, cursor e protetor de tela
│   ├── Hero.tsx            # editor ao vivo
│   ├── Interlude.tsx       # transição que estoura o frame
│   ├── Manifesto.tsx · Services.tsx · Projects.tsx · Marquee.tsx
│   ├── Stats.tsx · Team.tsx · Contact.tsx · Footer.tsx · AsciiMark.tsx
│   ├── CommandPalette.tsx · Inspect.tsx · StatusBar.tsx · Scramble.tsx
│   └── SmoothScroll.tsx    # Lenis + ScrollTrigger
├── lib/
│   ├── data.ts             # todo o conteúdo do site
│   ├── wordmark.ts         # contorno vetorial da palavra "overcode"
│   └── useActiveSection.ts
├── public/                 # fotos da equipe e prints dos projetos
└── docs/                   # imagens deste README
```

## ▍ Deploy

O site está na [Vercel](https://vercel.com), em **[overcode-ten.vercel.app](https://overcode-ten.vercel.app)**. Cada `git push` na `main` publica uma versão nova, sem configuração extra.

> O endereço `overcode.vercel.app` **não é nosso**: é de outro produto. Quando o site ganhar um domínio próprio, troque `site.url` em `lib/data.ts`, o `metadataBase` em `app/layout.tsx` e o endereço que aparece no loader (`components/Loader.tsx`) e no hero (`components/Hero.tsx`).

## ▍ Time

| | Dev | Frente |
|---|---|---|
| <img src="public/team/samuel.jpg" width="48" /> | **Samuel Sousa** · [@SamuelSousaDEV](https://github.com/SamuelSousaDEV) | Front-end, interface e agentes de IA |
| <img src="public/team/george.jpg" width="48" /> | **George Peixoto** · [@georgepxto](https://github.com/georgepxto) | Back-end, APIs e arquitetura |
| <img src="public/team/nicollas.jpg" width="48" /> | **Nicollas Viana** · [@bl0mkv1st](https://github.com/bl0mkv1st) | Segurança ofensiva |
| `MK` | **Mayk** · [@mayrkov](https://github.com/mayrkov) | Produto, mobile e negócio |

<div align="center">
<br />

**Tem um projeto?** [Fale no WhatsApp](https://wa.me/5586981902741?text=Ol%C3%A1%2C%20Overcode!%20Vim%20pelo%20GitHub.) · [samusousadev@zohomail.com](mailto:samusousadev@zohomail.com)

<sub>© 2026 Overcode · Parnaíba, PI · <code>process exited with code 0</code></sub>

</div>
