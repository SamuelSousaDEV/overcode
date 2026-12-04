// Conteúdo do site num lugar só. Para trocar texto, contato ou projeto, mexa aqui.

export const site = {
  name: "Overcode",
  url: "https://overcode-ten.vercel.app",
  city: "Parnaíba · PI",
  coords: "2.9055°S · 41.7734°W",
  // WhatsApp do Samuel (só números: 55 + DDD + número)
  whatsapp: "5586981902741",
  whatsappLabel: "+55 86 98190-2741",
  email: "samusousadev@zohomail.com",
};

export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export type Member = {
  id: string;
  name: string;
  handle: string;
  role: string;
  bio: string;
  photo?: string;
  initials: string;
  github: string;
};

export const team: Member[] = [
  {
    id: "samuel",
    name: "Samuel Sousa",
    handle: "SamuelSousaDEV",
    role: "Front-end & interface",
    bio: "Desenha e codifica o que o cliente vê: interface, animação e experiência. Também monta os agentes de IA de atendimento.",
    photo: "/team/samuel.jpg",
    initials: "SS",
    github: "https://github.com/SamuelSousaDEV",
  },
  {
    id: "george",
    name: "George Peixoto",
    handle: "georgepxto",
    role: "Back-end & arquitetura",
    bio: "APIs, banco de dados, integrações e automações. É quem faz o sistema aguentar o dia a dia da operação.",
    photo: "/team/george.jpg",
    initials: "GP",
    github: "https://github.com/georgepxto",
  },
  {
    id: "nicollas",
    name: "Nicollas Viana",
    handle: "bl0mkv1st",
    role: "Segurança ofensiva",
    bio: "Testa sites e sistemas do jeito que um atacante testaria, e entrega o que precisa ser corrigido antes que alguém explore.",
    photo: "/team/nicollas.jpg",
    initials: "NV",
    github: "https://github.com/bl0mkv1st",
  },
  {
    id: "mayk",
    name: "Mayk",
    handle: "mayrkov",
    role: "Produto, mobile & negócio",
    bio: "Traduz a ideia do cliente em produto, adapta cada tela pro celular e dá o aval final antes de qualquer entrega.",
    // TODO: colocar a foto do Mayk em /public/team/mayk.jpg e descomentar a linha abaixo
    // photo: "/team/mayk.jpg",
    initials: "MK",
    github: "https://github.com/mayrkov",
  },
];

export const memberById = (id: string) => team.find((m) => m.id === id)!;

export type Service = {
  code: string;
  title: string;
  desc: string;
  tags: string[];
  owners: string[];
  steps: string[];
};

export const services: Service[] = [
  {
    code: "web",
    title: "Sites e landing pages",
    desc: "Site institucional, página de campanha ou portal de conteúdo, desenhado do zero e rápido no celular.",
    tags: ["Next.js", "Astro", "SEO"],
    owners: ["samuel"],
    steps: ["design próprio, sem tema comprado", "responsivo de verdade", "SEO técnico e métricas", "formulário direto no WhatsApp"],
  },
  {
    code: "sys",
    title: "Sistemas e APIs",
    desc: "Painéis, área do cliente, integrações e APIs modeladas em cima do processo real da sua operação.",
    tags: ["Node", "PostgreSQL", "APIs"],
    owners: ["george"],
    steps: ["modelagem do banco", "API tipada e documentada", "painel administrativo", "integração com o que você já usa"],
  },
  {
    code: "app",
    title: "Apps e PWAs",
    desc: "Aplicativos pensados primeiro pro celular, que é onde o seu cliente realmente está.",
    tags: ["Flutter", "PWA", "React"],
    owners: ["mayk"],
    steps: ["mobile first", "instalável na tela inicial", "notificações", "funciona com internet ruim"],
  },
  {
    code: "ia",
    title: "Agentes de IA e automações",
    desc: "Atendente no WhatsApp que responde e agenda sozinho, e automações que tiram o trabalho repetitivo do time.",
    tags: ["WhatsApp", "Agentes", "Automação"],
    owners: ["samuel", "mayk"],
    steps: ["atendimento a qualquer hora", "agenda integrada", "qualificação de contatos", "humano no controle"],
  },
  {
    code: "sec",
    title: "Segurança",
    desc: "Auditoria e teste de invasão em sites e sistemas, com relatório do que corrigir e em que ordem.",
    tags: ["Pentest", "OWASP", "Hardening"],
    owners: ["nicollas"],
    steps: ["varredura de vulnerabilidades", "teste de invasão", "revisão de acessos e senhas", "relatório com correções"],
  },
];

export type ProjectKind = "site" | "sistema" | "ia" | "app";
export type Project = {
  slug: string;
  name: string;
  kind: ProjectKind;
  desc: string;
  stack: string[];
  author: string;
  status: "no ar" | "código aberto" | "demo";
  href: string;
  image?: string;
};

export const projects: Project[] = [
  {
    slug: "studio-analuiza",
    name: "Studio Ana Luiza",
    kind: "site",
    desc: "Site do salão de beleza em Parnaíba, com agendamento pelo WhatsApp.",
    stack: ["Astro"],
    author: "samuel",
    status: "no ar",
    href: "https://studio-analuiza.vercel.app",
    image: "/projects/studio-analuiza.jpg",
  },
  {
    slug: "veras-clin",
    name: "Veras Clin",
    kind: "site",
    desc: "Site da clínica odontológica do Dr. José Veras, focado em agendar consulta.",
    stack: ["Site"],
    author: "george",
    status: "no ar",
    href: "https://veras-clin.vercel.app",
    image: "/projects/veras-clin.jpg",
  },
  {
    slug: "dispeak",
    name: "Dispeak",
    kind: "sistema",
    desc: "Voz, transmissão de tela e chat self-hosted, com servidor de mídia próprio.",
    stack: ["TypeScript", "mediasoup", "WebSocket"],
    author: "samuel",
    status: "código aberto",
    href: "https://github.com/SamuelSousaDEV/Dispeak",
    image: "/projects/dispeak.jpg",
  },
  {
    slug: "monitorhub",
    name: "MonitorHub",
    kind: "sistema",
    desc: "Status em tempo real de integrações, infraestrutura e PIX num painel só.",
    stack: ["Node", "React", "Vite"],
    author: "george",
    status: "código aberto",
    href: "https://github.com/georgepxto/Monitor",
  },
  {
    slug: "maquina-de-leads",
    name: "Máquina de Leads",
    kind: "ia",
    desc: "Marketing automatizado: pesquisa de tendência, roteiro, edição e acompanhamento de leads do Instagram.",
    stack: ["Laravel", "React", "Workers"],
    author: "mayk",
    status: "código aberto",
    href: "https://github.com/mayrkov/Maquina-de-leads",
  },
  {
    slug: "hedge",
    name: "Hedge",
    kind: "sistema",
    desc: "Controle financeiro pessoal e compartilhado, pra quem divide as contas da casa.",
    stack: ["Web app"],
    author: "samuel",
    status: "demo",
    href: "https://samuelsousadev.com.br/projects/hedge",
    image: "/projects/hedge.jpg",
  },
  {
    slug: "apice",
    name: "Ápice",
    kind: "sistema",
    desc: "Plataforma de estudos para a prova do ENARE, com trilhas, revisão e simulados.",
    stack: ["TypeScript", "Supabase"],
    author: "samuel",
    status: "código aberto",
    href: "https://github.com/SamuelSousaDEV/Apice-public",
    image: "/projects/apice.jpg",
  },
  {
    slug: "wireless-battery",
    name: "Wireless Battery",
    kind: "app",
    desc: "A bateria do mouse, teclado e fone sem fio direto na barra do Windows, num executável nativo.",
    stack: ["Rust"],
    author: "george",
    status: "código aberto",
    href: "https://github.com/georgepxto/wireless-battery-rust",
  },
  {
    slug: "bot-diario-oficial",
    name: "Bot Diário Oficial",
    kind: "ia",
    desc: "Bot no Telegram que lê o Diário Oficial do Piauí todo dia e avisa quando aparece a palavra que importa.",
    stack: ["Python", "Telegram"],
    author: "george",
    status: "código aberto",
    href: "https://github.com/georgepxto/BOT_DIARIOOFICIAL",
  },
];

// Hash decorativo e estável para cada projeto (estilo git log)
export const fakeHash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};

export const sections = [
  { id: "inicio", file: "inicio.tsx", label: "Início" },
  { id: "manifesto", file: "readme.md", label: "Manifesto" },
  { id: "servicos", file: "servicos.ts", label: "Serviços" },
  { id: "projetos", file: "projetos.log", label: "Projetos" },
  { id: "equipe", file: "equipe.json", label: "Equipe" },
  { id: "contato", file: "contato.sh", label: "Contato" },
];
