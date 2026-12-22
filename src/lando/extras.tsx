// Small finishing pieces for the lando-style site: text decoding, a custom cursor, scroll progress,
// background code rain, magnetic buttons and a local clock. All honour prefers-reduced-motion.
import { useEffect, useRef, useState } from 'react';

export const REDUCED =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FINE =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const GLYPHS = '01ABCDEF{}<>[]/\\=+*#$%&;:!?@^~|_';
const running = new WeakMap<HTMLElement, number>();

/* Decode an element's text from random glyphs, left to right. Keeps the final text in data-text. */
export function scramble(el: HTMLElement, duration = 700) {
  if (REDUCED) return;
  const final = el.dataset.text ?? el.textContent ?? '';
  el.dataset.text = final;
  cancelAnimationFrame(running.get(el) ?? 0);
  const start = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const fixed = Math.floor(p * final.length);
    let out = final.slice(0, fixed);
    for (let i = fixed; i < final.length; i++)
      out += final[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.textContent = out;
    if (p < 1) running.set(el, requestAnimationFrame(tick));
    else el.textContent = final;
  };
  running.set(el, requestAnimationFrame(tick));
}

/* Lime dot + ring that follows the mouse; the ring grows over links and shows a label from data-cursor. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  useEffect(() => {
    if (!FINE || REDUCED) return;
    document.documentElement.classList.add('has-cursor');
    let x = innerWidth / 2,
      y = innerHeight / 2,
      rx = x,
      ry = y,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = (e.target as HTMLElement).closest<HTMLElement>(
        'a, button, [role=button], input, textarea, [data-cursor]'
      );
      ring.current?.classList.toggle('big', Boolean(t));
      setLabel(t?.dataset.cursor ?? '');
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate(${x}px, ${y}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    const hide = () => ring.current?.parentElement?.classList.add('off');
    const show = () => ring.current?.parentElement?.classList.remove('off');
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    document.documentElement.addEventListener('pointerenter', show);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      document.documentElement.removeEventListener('pointerenter', show);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);
  if (!FINE || REDUCED) return null;
  return (
    <div className="ld-cursor" aria-hidden>
      <div ref={ring} className="ring">
        <span>{label}</span>
      </div>
      <div ref={dot} className="dot" />
    </div>
  );
}

/* Thin lime bar across the top that fills as you scroll the page. */
export function Progress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return <div className="ld-progress" ref={bar} aria-hidden />;
}

/* Which section is under the nav, as "02 / about". */
export function useSection(ids: string[], labels: string[]) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const on = () => {
      let k = 0;
      ids.forEach((id, j) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r && r.top <= innerHeight * 0.4) k = j;
      });
      setI(k);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [ids]);
  return `${String(i + 1).padStart(2, '0')} / ${labels[i].toLowerCase()}`;
}

/* Faint screen-wide code rain behind the hero figure; `fade` (0..1) dims it as the person decodes. */
export function CodeRain({ fade }: { fade: React.MutableRefObject<number> }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (REDUCED) return;
    const c = cv.current!,
      x = c.getContext('2d')!;
    const dpr = Math.min(devicePixelRatio || 1, 2),
      cell = 16;
    let cols: number[] = [],
      speeds: number[] = [],
      raf = 0,
      last = 0,
      visible = true;
    const size = () => {
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
      const n = Math.ceil(c.clientWidth / cell);
      cols = Array.from({ length: n }, () => Math.random() * -60);
      speeds = Array.from({ length: n }, () => 0.35 + Math.random() * 0.9);
    };
    size();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(c);
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || t - last < 45) return;
      last = t;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.fillStyle = 'rgba(13,15,11,0.16)';
      x.fillRect(0, 0, c.clientWidth, c.clientHeight);
      x.font = '13px ui-monospace, Menlo, Consolas, monospace';
      c.style.opacity = String(0.55 * (1 - fade.current));
      for (let i = 0; i < cols.length; i++) {
        const y = cols[i] * cell;
        x.fillStyle = Math.random() < 0.06 ? '#e9ffd0' : '#6f8a1c';
        x.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], i * cell, y);
        cols[i] += speeds[i];
        if (y > c.clientHeight && Math.random() > 0.975) cols[i] = Math.random() * -20;
      }
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', size);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', size);
    };
  }, [fade]);
  return <canvas ref={cv} className="ld-rain" aria-hidden />;
}

/* Buttons lean toward the cursor a little. */
export function useMagnetic() {
  useEffect(() => {
    if (!FINE || REDUCED) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('.ld-btn, .ld-menu-btn'));
    const offs = els.map(el => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
      };
      const out = () => {
        el.style.translate = '';
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', out);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', out);
      };
    });
    return () => offs.forEach(f => f());
  }, []);
}

/* Rudra's local time (Sault Ste. Marie, Ontario). */
export function LocalTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-CA', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/Toronto',
    }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 20000);
    return () => clearInterval(id);
  }, []);
  return <>{t}</>;
}
