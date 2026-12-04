import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import Stats from "@/components/Stats";
import Team from "@/components/Team";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import StatusBar from "@/components/StatusBar";
import CommandPalette from "@/components/CommandPalette";
import Inspect from "@/components/Inspect";
import Interlude from "@/components/Interlude";
import { Cursor, Frame, ScrollRail, Screensaver } from "@/components/Chrome";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Loader />
      <Nav />
      <main>
        <Hero />
        <Interlude
          id="intro-1"
          n="→"
          file="limite.tsx"
          small="Template cabe em qualquer negócio."
          big={["O seu não cabe", "em template."]}
          cta="iniciar projeto"
        />
        <Manifesto />
        <Services />
        <Projects />
        <Stats />
        <Team />
        <Interlude
          id="intro-2"
          n="→"
          file="build.log"
          small="Seu concorrente já está no ar."
          big={["E o seu projeto,", "ainda em build?"]}
          cta="começar agora"
        />
        <Contact />
      </main>
      <Footer />
      <StatusBar />
      <Frame />
      <ScrollRail />
      <CommandPalette />
      <Inspect />
      <Screensaver />
      <Cursor />
    </>
  );
}
