import { lazy, Suspense, useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Site from "./lando/Site";
import { config } from "./constants/config";

gsap.registerPlugin(ScrollTrigger);

// Naresh Khatri's keyboard: one fixed canvas behind the page. Every section except Skills
// has a solid background, so it only shows through in Skills.
const KeyboardScene = lazy(() => import("./components/keyboard/keyboard-scene"));

const App = () => {
  useEffect(() => {
    document.title = config.html.title;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Lenis on GSAP's ticker, same pattern as Naresh's smooth-scroll.tsx
    const lenis = new Lenis({ duration: 1.3 });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const anchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a || a.getAttribute("href") === "#") return;
      const el = document.querySelector(a.getAttribute("href")!);
      if (el) {
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement);
      }
    };
    document.addEventListener("click", anchor);
    return () => {
      document.removeEventListener("click", anchor);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-0">
        <Suspense fallback={null}>
          <KeyboardScene maxDpr={Math.min(window.devicePixelRatio || 1, 2)} />
        </Suspense>
      </div>
      <Site />
    </>
  );
};

export default App;
