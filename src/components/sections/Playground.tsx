// Car, props, matcaps and floor colours from Bruno Simon's folio-2019 (MIT, © 2019 Bruno Simon).
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";

import { SectionWrapper } from "../../hoc";
import { config } from "../../constants/config";
import { Header } from "../atoms/Header";
import { fadeIn } from "../../utils/motion";
import { model } from "../../lib/models";

const BASE = import.meta.env.BASE_URL;
const DRACO = `${BASE}draco/`;
const url = (p: string) => `${BASE}folio/${p}`;

const MATCAPS = ["beige", "black", "blue", "brown", "emeraldGreen", "gray", "green", "metal", "orange", "purple", "red", "white", "yellow"];
const PURE: Record<string, number> = { pureRed: 0xff0000, pureWhite: 0xffffff, pureYellow: 0xffe889 };

const keys: Record<string, boolean> = {};
let driveEnabled = false;

// Same rule as folio-2019's Objects.js: the material comes from the mesh name.
function useMatcapScene(name: Parameters<typeof model>[0]) {
  const { scene } = useGLTF(model(name), DRACO);
  const textures = useTexture(MATCAPS.map((m) => url(`matcaps/${m}.png`)));
  return useMemo(() => {
    const byName: Record<string, THREE.Texture> = {};
    MATCAPS.forEach((m, i) => {
      textures[i].colorSpace = THREE.SRGBColorSpace;
      byName[m.toLowerCase()] = textures[i];
    });
    const clone = scene.clone(true);
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (/^center/.test(o.name)) o.visible = false;
      if (!mesh.isMesh) return;
      const pure = Object.keys(PURE).find((k) => mesh.name.startsWith(k));
      if (pure) {
        mesh.material = new THREE.MeshBasicMaterial({ color: PURE[pure] });
        return;
      }
      const m = mesh.name.match(/^shade([a-z]+)/i);
      const tex = m && byName[m[1].toLowerCase()];
      mesh.material = new THREE.MeshMatcapMaterial({ matcap: tex || byName.white });
    });
    return clone;
  }, [scene, textures]);
}

// Floor gradient: folio-2019 World/Floor.js colours on one big quad.
function Floor() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(80, 80, 1, 1);
    const c = ["#f5883c", "#ff9043", "#f5aa58", "#fccf92"].map((h) => new THREE.Color(h));
    const arr = new Float32Array(12);
    c.forEach((col, i) => col.toArray(arr, i * 3));
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial vertexColors />
    </mesh>
  );
}

type Prop = { kind: "cone" | "bowlingPin" | "brick" | "bowlingBall"; p: THREE.Vector2; v: THREE.Vector2; r: number; tilt: number; spin: number; dir: number };
const tips = (p: Prop) => p.kind === "cone" || p.kind === "bowlingPin";

function makeProps(): Prop[] {
  const list: Prop[] = [];
  const add = (kind: Prop["kind"], x: number, y: number, r: number) =>
    list.push({ kind, p: new THREE.Vector2(x, y), v: new THREE.Vector2(), r, tilt: 0, spin: 0, dir: 0 });
  for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) add("bowlingPin", 9 + i * 0.6, (j - i / 2) * 0.6, 0.18);
  add("bowlingBall", 5, 0, 0.35);
  for (let i = 0; i < 6; i++) add("cone", -4 + i * 1.6, 4.5 + (i % 2) * 0.8, 0.3);
  for (let i = 0; i < 8; i++) add("brick", -6 - (i % 2) * 0.55, -4 + Math.floor(i / 2) * 0.6, 0.25);
  return list;
}

const axis = new THREE.Vector3();
function PropMesh({ prop }: { prop: Prop }) {
  const scene = useMatcapScene(prop.kind);
  const ref = useRef<THREE.Group>(null!);
  useFrame(() => {
    const g = ref.current;
    g.position.set(prop.p.x, prop.p.y, 0);
    g.rotation.set(0, 0, prop.spin);
    // tip over around the axis perpendicular to the push
    axis.set(-Math.sin(prop.dir), Math.cos(prop.dir), 0);
    g.rotateOnWorldAxis(axis, prop.tilt);
  });
  return <primitive ref={ref} object={scene} />;
}

const WHEEL_POS: [number, number, number][] = [
  [0.635, 0.39, 0.25],
  [0.635, -0.39, 0.25],
  [-0.475, 0.39, 0.25],
  [-0.475, -0.39, 0.25],
];

function Car({ props }: { props: Prop[] }) {
  const chassis = useMatcapScene("chassis");
  const antena = useMatcapScene("antena");
  const brake = useMatcapScene("backLightsBrake");
  const wheelScene = useMatcapScene("wheel");
  const wheels = useMemo(() => WHEEL_POS.map(() => wheelScene.clone(true)), [wheelScene]);
  const car = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const steerRefs = useRef<THREE.Group[]>([]);
  const spinRefs = useRef<THREE.Group[]>([]);
  const st = useRef({ x: 0, y: 0, a: 0, speed: 0, steer: 0, roll: 0, wheel: 0 });
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const s = st.current;
    const k: Record<string, boolean> = driveEnabled ? keys : {};
    const up = k.ArrowUp || k.KeyW || k.KeyZ;
    const down = k.ArrowDown || k.KeyS;
    const left = k.ArrowLeft || k.KeyA || k.KeyQ;
    const right = k.ArrowRight || k.KeyD;
    const max = k.ShiftLeft || k.ShiftRight ? 14 : 8;
    if (up) s.speed += 18 * dt;
    else if (down) s.speed -= 14 * dt;
    else s.speed *= 1 - 2.2 * dt;
    s.speed = THREE.MathUtils.clamp(s.speed, -5, max);
    const steerTo = (left ? 1 : 0) - (right ? 1 : 0);
    s.steer += (steerTo * 0.6 - s.steer) * Math.min(1, 10 * dt);
    s.a += s.steer * s.speed * 0.32 * dt;
    s.x = THREE.MathUtils.clamp(s.x + Math.cos(s.a) * s.speed * dt, -30, 30);
    s.y = THREE.MathUtils.clamp(s.y + Math.sin(s.a) * s.speed * dt, -30, 30);
    s.roll += (s.steer * s.speed * 0.012 - s.roll) * Math.min(1, 6 * dt);
    s.wheel += (s.speed * dt) / 0.25;

    car.current.position.set(s.x, s.y, 0);
    car.current.rotation.set(0, 0, s.a);
    body.current.rotation.set(s.roll, 0, 0);
    brake.visible = !!down && s.speed > 0.2;
    steerRefs.current.forEach((w, i) => w && w.rotation.set(0, 0, (i < 2 ? s.steer : 0) + (i % 2 ? Math.PI : 0)));
    spinRefs.current.forEach((w, i) => w && w.rotation.set(0, i % 2 ? -s.wheel : s.wheel, 0));

    // push props: simple circle collisions, no physics engine
    for (const p of props) {
      const dx = p.p.x - s.x;
      const dy = p.p.y - s.y;
      const dist = Math.hypot(dx, dy);
      const min = p.r + 0.75;
      if (dist < min && dist > 1e-4) {
        const nx = dx / dist, ny = dy / dist;
        p.p.set(s.x + nx * min, s.y + ny * min);
        const push = Math.abs(s.speed) * 1.1 + 1;
        p.v.x += nx * push;
        p.v.y += ny * push;
        if (tips(p)) p.dir = Math.atan2(p.v.y, p.v.x);
      }
      if (p.v.lengthSq() > 0.01) {
        for (const q of props) {
          if (q === p) continue;
          const ex = q.p.x - p.p.x, ey = q.p.y - p.p.y;
          const l = Math.hypot(ex, ey);
          const m = p.r + q.r;
          if (l < m && l > 1e-4) {
            const f = p.v.length() * 0.6;
            q.v.x += (ex / l) * f;
            q.v.y += (ey / l) * f;
            q.p.x += (ex / l) * (m - l);
            q.p.y += (ey / l) * (m - l);
            if (tips(q)) q.dir = Math.atan2(q.v.y, q.v.x);
          }
        }
      }
      p.p.x += p.v.x * dt;
      p.p.y += p.v.y * dt;
      p.v.multiplyScalar(Math.max(0, 1 - (p.kind === "bowlingBall" ? 0.6 : 2.5) * dt));
      if (tips(p) && p.v.length() > 1.5) p.tilt = Math.min(Math.PI / 2, p.tilt + 6 * dt);
      p.spin += p.v.length() * dt * 0.8;
    }

    // folio-2019 style angled follow camera (Z up)
    look.set(s.x, s.y, 0);
    desired.set(s.x - 6, s.y - 9, 10);
    camera.position.lerp(desired, Math.min(1, 4 * dt));
    camera.lookAt(look);
  });

  return (
    <group ref={car}>
      <group ref={body}>
        <primitive object={chassis} />
        <primitive object={antena} />
        <primitive object={brake} />
      </group>
      {wheels.map((w, i) => (
        <group key={i} position={WHEEL_POS[i]} ref={(el) => { if (el) steerRefs.current[i] = el; }}>
          <group ref={(el) => { if (el) spinRefs.current[i] = el; }}>
            {/* wheel.glb is authored at (0.64, 0.39, 0.24): move it back to its own centre */}
            <primitive object={w} position={[-0.64, -0.39, -0.24]} />
          </group>
        </group>
      ))}
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[1.1, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

function World() {
  const props = useMemo(makeProps, []);
  return (
    <>
      <Floor />
      <Car props={props} />
      {props.map((p, i) => (
        <PropMesh key={i} prop={p} />
      ))}
    </>
  );
}

function PadButton({ code, label }: { code: string; label: string }) {
  const set = (v: boolean) => (e: React.PointerEvent) => {
    e.preventDefault();
    driveEnabled = true;
    keys[code] = v;
  };
  return (
    <button
      aria-label={label}
      className="h-12 w-12 touch-none select-none rounded-xl bg-black/40 text-xl font-bold text-white backdrop-blur active:bg-black/70"
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerLeave={set(false)}
      onPointerCancel={set(false)}
    >
      {label}
    </button>
  );
}

const Playground = () => {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const stop = () => {
      driveEnabled = false;
      setActive(false);
      for (const k in keys) keys[k] = false;
    };
    const down = (e: KeyboardEvent) => {
      if (!driveEnabled) return;
      if (e.code === "Escape") return stop();
      keys[e.code] = true;
      if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    const outside = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) stop();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerdown", outside);
    return () => {
      stop();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerdown", outside);
    };
  }, []);

  return (
    <>
      <Header useMotion={true} {...config.sections.playground} />
      <motion.p variants={fadeIn("", "", 0.1, 1)} className="text-secondary mt-3 max-w-3xl text-[17px] leading-[30px]">
        {config.sections.playground.content}
      </motion.p>

      <div
        ref={box}
        className="relative mt-10 h-[70vh] min-h-[420px] w-full overflow-hidden rounded-2xl border border-white/10"
        onPointerDown={() => {
          driveEnabled = true;
          setActive(true);
        }}
      >
        <Canvas dpr={[1, 1.75]} camera={{ fov: 40, near: 0.1, far: 200, position: [-6, -9, 10], up: [0, 0, 1] }}>
          <color attach="background" args={["#f5883c"]} />
          <Suspense fallback={null}>
            <World />
          </Suspense>
        </Canvas>

        {!active && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="rounded-full bg-black/60 px-5 py-2 text-sm font-semibold text-white">
              Click to drive · WASD / arrows · Shift to boost · Esc to stop
            </span>
          </div>
        )}

        <div className="absolute bottom-4 right-4 grid grid-cols-3 gap-2 md:hidden">
          <span />
          <PadButton code="ArrowUp" label="▲" />
          <span />
          <PadButton code="ArrowLeft" label="◀" />
          <PadButton code="ArrowDown" label="▼" />
          <PadButton code="ArrowRight" label="▶" />
        </div>

        <a
          href="https://github.com/brunosimon/folio-2019"
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-3 left-3 rounded bg-black/40 px-2 py-1 text-[11px] text-white/80"
        >
          Car &amp; props: Bruno Simon, folio-2019 (MIT)
        </a>
      </div>
    </>
  );
};

export default SectionWrapper(Playground, "playground");
