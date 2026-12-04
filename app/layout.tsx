import type { Metadata, Viewport } from "next";
import "@fontsource-variable/sora";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://overcode-ten.vercel.app"),
  title: "Overcode · Software sob medida, do primeiro commit ao deploy",
  description:
    "Sites, sistemas, apps, agentes de IA e segurança sob medida. Quatro devs de Parnaíba (PI) cuidando do seu projeto do código ao deploy.",
  openGraph: {
    title: "Overcode",
    description: "Software sob medida, do primeiro commit ao deploy.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#05060d" };

// Roda antes do primeiro paint:
// - recarregar a página (F5, Ctrl+R ou Ctrl+Shift+R) volta pro topo e reinicia a abertura;
// - fora isso, se a abertura já rodou nesta aba, o loader fica escondido.
const bootScript = `try{
  history.scrollRestoration='manual';
  var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  if(nav&&nav.type==='reload'){sessionStorage.removeItem('oc-booted');}
  if(location.hash){history.replaceState(null,'',location.pathname+location.search);}
  window.scrollTo(0,0);
  if(sessionStorage.getItem('oc-booted')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('booted');
}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
