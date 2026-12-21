import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "./lando.css";
import type { RevealState } from "./HeadReveal";
import { config } from "../constants/config";
import { experiences, projects, leadership } from "../constants";
import { SKILLS } from "../constants/skills";
import { usePreloader } from "../components/layout/preloader";

gsap.registerPlugin(ScrollTrigger);
// VITE_REVEAL=code builds the "code to human" hero (preview); default is the headset reveal
const CODE = import.meta.env.VITE_REVEAL === "code";
const HeadReveal = lazy(() => (CODE ? import("./HeadRevealCode") : import("./HeadReveal")));

const GITHUB = "https://github.com/Rudra2211";
const LINKEDIN = "https://linkedin.com/in/rudra-patel-421623319";
const NAV = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Projects" },
  { id: "job", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/* Words rise out of a mask when they scroll into view. */
function Split({ text, className = "", as: Tag = "span" }: { text: string; className?: string; as?: any }) {
  return (
    <Tag className={className} data-split>
      {text.split(" ").map((w, i) => (
        <span key={i} className="ld-line" style={{ display: "inline-block", marginRight: "0.22em" }}>
          <span className="ld-word">{w}</span>
        </span>
      ))}
    </Tag>
  );
}

function Loader({ onEnter }: { onEnter: () => void }) {
  const { isLoading, bypassLoading } = usePreloader();
  const [n, setN] = useState(0);
  useEffect(() => {
    // never keep visitors waiting on a slow or missing GPU
    const t = window.setTimeout(bypassLoading, 9000);
    return () => window.clearTimeout(t);
  }, [bypassLoading]);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const id = window.setInterval(() => setN((v) => Math.min(isLoading ? 92 : 100, v + Math.ceil(Math.random() * 7))), 70);
    return () => window.clearInterval(id);
  }, [isLoading]);
  const ready = n >= 100;
  const enter = () => {
    setGone(true);
    onEnter();
  };
  return (
    <div className={`ld-loader ${gone ? "gone" : ""}`} aria-hidden={gone}>
      <div style={{ display: "flex", justifyContent: "space-between" }} className="ld-label">
        <span>rudra patel</span>
        <span>portfolio · {new Date().getFullYear()}</span>
      </div>
      <div>
        <div className="disp count">{String(n).padStart(3, "0")}</div>
        <div className="bar"><i style={{ width: `${n}%` }} /></div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, gap: 16, flexWrap: "wrap" }}>
          <span className="ld-label">{ready ? "ready when you are" : "loading the world"}</span>
          <button className="ld-btn" disabled={!ready} style={{ opacity: ready ? 1 : 0.35 }} onClick={enter}>
            Load Rudra ↗
          </button>
        </div>
      </div>
    </div>
  );
}

const LIGHT = ["about", "job", "stack"];

function Nav() {
  const [open, setOpen] = useState(false);
  const [light, setLight] = useState(false);
  useEffect(() => {
    // Ink nav over cream/lime sections, cream nav over dark ones (replaces the blend mode, which turned blue on lime).
    const check = () => setLight(LIGHT.some((id) => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return Boolean(r && r.top <= 44 && r.bottom > 44);
    }));
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <>
      <header className={`ld-nav ${light ? "on-light" : ""}`}>
        <a href="#top" className="disp mark" aria-label="Home">RP</a>
        <span className="meta">cs student · developer · 3d builder</span>
        <button className="ld-menu-btn" onClick={() => setOpen(true)}>menu</button>
      </header>
      <div className={`ld-menu ${open ? "open" : ""}`} aria-hidden={!open}>
        <button className="ld-btn ghost close" onClick={() => setOpen(false)}>close ✕</button>
        <nav>
          {NAV.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="disp big" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div style={{ alignSelf: "end", display: "grid", gap: 10 }}>
          <span className="ld-label">business enquiries</span>
          <a href={`mailto:${config.html.email}`} style={{ fontSize: 20 }}>{config.html.email}</a>
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <a className="ld-btn ghost" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
            <a className="ld-btn ghost" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
      </div>
    </>
  );
}

function Hero() {
  const sec = useRef<HTMLElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const state = useRef<RevealState>({ mx: -9999, my: -9999, inside: false, progress: 0, touch: false });

  useEffect(() => {
    state.current.touch = window.matchMedia("(hover: none)").matches;
    const el = sec.current!;
    let idle = 0;
    const move = (e: PointerEvent) => {
      // any pointer counts (mouse, pen, touch, VR-browser laser); outside the hero the circle drifts on its own
      const r = el.querySelector(".stage")!.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { leave(); return; }
      state.current.mx = e.clientX - r.left;
      state.current.my = e.clientY - r.top;
      state.current.inside = true;
      state.current.at = performance.now();
      if (ring.current) {
        ring.current.style.left = `${state.current.mx}px`;
        ring.current.style.top = `${state.current.my}px`;
        ring.current.style.opacity = state.current.progress > 0.15 ? "0" : "1";
        clearTimeout(idle);
        idle = window.setTimeout(() => { if (ring.current) ring.current.style.opacity = "0"; }, 4000);
      }
    };
    const leave = () => {
      state.current.inside = false;
      if (ring.current) ring.current.style.opacity = "0";
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        state.current.progress = self.progress;
        if (ring.current && self.progress > 0.15) ring.current.style.opacity = "0";
      },
    });
    // big name drifts apart as the headset goes on
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1 } });
    tl.to(".ld-hero .name", { scale: 1.25, opacity: 0.35, ease: "none" }, 0)
      .to(".ld-hero .corner, .ld-hero .sig", { y: -40, opacity: 0, ease: "none" }, 0.55);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      st.kill();
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);

  return (
    <section id="top" ref={sec} className="ld-sec ld-hero">
      <div className="stage">
        <div className="disp name">Rudra</div>
        <Suspense fallback={null}>
          <HeadReveal state={state} />
        </Suspense>
        <div ref={ring} className="ring" style={{ width: "38vmin", height: "38vmin", opacity: 0 }} />
        <span className="sig">Rudra</span>
        <div className="corner tl">
          <span className="ld-label">computer science · algoma university · class of 2028</span>
        </div>
        <div className="corner bl">
          <h1 className="disp">Rudra Patel</h1>
          <p style={{ marginTop: 10, color: "#c9c8bd", fontSize: 15 }}>
            Full-stack developer, three.js and Unity builder. Currently IT Assistant at Algoma University and developer intern at Shipped Hospitality.
          </p>
        </div>
        <div className="corner br">
          <span className="ld-label">next up</span>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>Open to internships</div>
          <a href="#contact" className="ld-btn" style={{ marginTop: 14 }}>Get in touch ↗</a>
        </div>
        <span className="hint">{CODE ? "move your cursor over the code · scroll to decode" : "move your cursor over the face · scroll to put the headset on"}</span>
      </div>
    </section>
  );
}

function Message() {
  return (
    <section id="about" className="ld-sec ld-msg ld-wipe">
      <span className="ld-label">message from rudra</span>
      <p className="big" style={{ marginTop: 26 }}>
        I'm a Computer Science student at Algoma University who likes to <b>build</b> things people actually use: a PostgreSQL-backed REST
        platform, a provably fair crash game, a forecasting dashboard with an NLP chatbot and Unity worlds you can <b>walk</b> through. Team
        leader, problem solver, always <b>shipping</b>.
      </p>
      <div className="facts">
        {[
          ["4", "roles held"],
          ["5", "shipped projects"],
          ["18", "skills on the keyboard"],
          ["2028", "graduating"],
        ].map(([n, l]) => (
          <div key={l}>
            <div className="disp">{n}</div>
            <div className="ld-label" style={{ marginTop: 8 }}>{l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

const ART = ["#d4ff2b", "#efede3", "#d4ff2b", "#efede3"];
const YEARS = ["ThunderHacks II, 2025", "COSC-3506, 2025", "Algoma University, 2025", "Algoma University, 2026", "Personal, 2026"];
const LINES = [
  <>Every crash point can be <em>verified</em> by the player.</>,
  <>Accessible, mobile-friendly and <em>deployed</em>.</>,
  <>From model to dashboard to <em>chatbot</em>.</>,
];

function Work() {
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const t = track.current!;
    const dist = () => Math.max(0, t.scrollWidth - window.innerWidth);
    const tween = gsap.to(t, {
      x: () => -dist(),
      ease: "none",
      scrollTrigger: { trigger: sec.current, pin: ".ld-work .pin", start: "top top", end: () => `+=${dist()}`, scrub: 1, invalidateOnRefresh: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);
  return (
    <section id="work" ref={sec} className="ld-sec ld-work">
      <div className="pin">
        <div className="head">
          <h2 className="disp"><Split text="On the build" /></h2>
          <span className="ld-label">scroll →</span>
        </div>
        <div className="ld-track" ref={track}>
          {projects.map((p, i) => (
            <FragmentCard key={p.name} i={i} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FragmentCard({ i, p }: { i: number; p: (typeof projects)[number] }) {
  return (
    <>
      <a className="ld-card" href={p.sourceCodeLink} target="_blank" rel="noreferrer">
        <div className="art" style={{ background: ART[i % ART.length] }}>
          <span className="disp num">{String(i + 1).padStart(2, "0")}</span>
          <span className="disp">{p.name}</span>
        </div>
        <div className="body">
          <span className="cap">{YEARS[i]}</span>
          <p>{p.description}</p>
          <div className="tags">
            {p.tags.map((t) => (
              <span key={t.name} className="ld-pill">{t.name}</span>
            ))}
          </div>
        </div>
      </a>
      {LINES[i] && <div className="ld-quote"><p>{LINES[i]}</p></div>}
    </>
  );
}

function Job() {
  const [tab, setTab] = useState<"on" | "off">("on");
  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const rows =
    tab === "on"
      ? experiences.map((x) => ({ when: x.date, role: x.title, org: x.companyName, points: x.points }))
      : leadership.map((x) => ({ when: x.when, role: x.role, org: x.org, points: [] as string[] }));
  return (
    <section id="job" className="ld-sec ld-job ld-wipe">
      <span className="ld-label">experience</span>
      <div className="split" style={{ marginTop: 26 }}>
        {(["on", "off"] as const).map((k) => (
          <div key={k} className={`ld-jcard ${tab === k ? "on" : ""}`} onPointerMove={track} onClick={() => setTab(k)} role="button" tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setTab(k)}>
            <span className="ld-label" style={{ color: "inherit", opacity: 0.7 }}>{k === "on" ? "work, internships, teaching" : "clubs, volunteering, leadership"}</span>
            <div className="disp">{k === "on" ? <>On the<br />job</> : <>Off the<br />job</>}</div>
          </div>
        ))}
      </div>
      <div className="ld-rows">
        {rows.map((r) => (
          <div className="ld-row" key={r.role + r.org}>
            <span className="ld-label" style={{ color: "#5c6152" }}>{r.when}</span>
            <span className="role">{r.role}</span>
            <span style={{ fontSize: 16 }}>{r.org}</span>
            <span aria-hidden>↗</span>
            {r.points.length > 0 && (
              <div className="more">
                <div><ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills" className="ld-sec ld-skills">
      <h2 className="disp"><Split text="Skill set" /></h2>
      <p className="sticky-note">
        Eighteen keys, one per skill. Hover or tap a key, or press the matching key on your keyboard.
      </p>
    </section>
  );
}

function Stack() {
  const items = Object.values(SKILLS);
  const row = (rev: boolean) => (
    <div className={`ld-marq ${rev ? "rev" : ""}`} aria-hidden={rev}>
      {[...items, ...items].map((s, i) => (
        <span key={i} className="disp">
          <img src={s.icon} alt="" />
          {s.label ?? s.name}
        </span>
      ))}
    </div>
  );
  return (
    <section id="stack" className="ld-sec ld-stack">
      {row(false)}
      {row(true)}
    </section>
  );
}

const CREDITS = [
  ["3D keyboard, keycap sounds and scroll choreography", "Naresh Khatri, 3d-portfolio (MIT)", "https://github.com/Naresh-Khatri/3d-portfolio"],
  ["Hero avatar", "Ready Player Me sample avatar, via the three.js examples", "https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf"],
  ["VR headset", "\"Oculus Quest VR Headset\" by blackcube4 (CC BY 4.0), via Objaverse", "https://sketchfab.com/3d-models/0d6c1d6aa3f747a5b35f8105ed585418"],
  ["Project scaffold", "Liron Abutbul / Adrian Hajdin, reactjs18-3d-portfolio (MIT)", "https://github.com/ladunjexa/reactjs18-3d-portfolio"],
  ["Technology icons", "Devicon (MIT)", "https://github.com/devicons/devicon"],
  ["Keyboard renderer", "@chibi3d/runtime (MIT)", "https://www.npmjs.com/package/@chibi3d/runtime"],
  ["Layout and motion", "inspired by landonorris.com (Off+Brand); no assets reused", "https://landonorris.com"],
];

function Footer() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio message from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`);
    window.location.href = `mailto:${config.html.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };
  return (
    <footer id="contact" className="ld-sec ld-foot ld-wipe">
      <span className="ld-label">contact</span>
      <h2 className="disp huge" style={{ marginTop: 20 }}>
        <Split text="Always" />
        <br />
        <em><Split text="building." /></em>
      </h2>
      <div className="grid">
        <form onSubmit={submit}>
          <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <textarea required rows={4} placeholder="What do you want to build together?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <button className="ld-btn" type="submit" style={{ justifySelf: "start", marginTop: 10 }}>Send ↗</button>
          <p style={{ fontSize: 13, color: "var(--grey)" }}>
            {sent ? "Your email app should open with the message. If it didn't, write to the address on the right." : "Opens your email app."}
          </p>
        </form>
        <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
          <span className="ld-label">business enquiries</span>
          <a href={`mailto:${config.html.email}`} style={{ fontSize: "clamp(18px, 2vw, 26px)", fontWeight: 600 }}>{config.html.email}</a>
          <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
            <a className="ld-btn ghost" href={GITHUB} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a className="ld-btn ghost" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
        </div>
      </div>
      <div className="credits">
        {CREDITS.map(([what, who, href]) => (
          <span key={href}>{what}: <a href={href} target="_blank" rel="noreferrer">{who}</a></span>
        ))}
        <span style={{ marginTop: 12 }}>© {new Date().getFullYear()} {config.html.fullName}</span>
      </div>
    </footer>
  );
}

export default function Site() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!entered) return;
    const ctx = gsap.context(() => {
      // sections slide up over the one before, opening from a rounded inset
      gsap.utils.toArray<HTMLElement>(".ld-wipe").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(6% 3% 0% 3% round 36px)" }, {
          clipPath: "inset(0% 0% 0% 0% round 36px)", ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: true },
        });
      });
      // masked word reveals
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        gsap.from(el.querySelectorAll(".ld-word"), {
          yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });
      gsap.from(".ld-hero .name", { yPercent: 30, opacity: 0, duration: 1.4, ease: "power4.out", delay: 0.3 });
      gsap.from(".ld-hero .corner, .ld-hero .sig", { y: 40, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.6 });
    });
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [entered]);

  return (
    <div className="ld">
      <Loader onEnter={() => setEntered(true)} />
      <Nav />
      <main>
        <Hero />
        <Message />
        <Work />
        <Job />
        <Skills />
        <Stack />
        <Footer />
      </main>
    </div>
  );
}
