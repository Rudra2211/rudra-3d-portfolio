// "Code to human" hero: the avatar is drawn twice. Outside a wobbling circle around the cursor it is
// a figure made of falling code (screen-space glyph rain shaded by the body's own shape); inside the
// circle it is the real person. Scrolling grows the circle until the whole person is decoded.
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { model } from "../lib/models";
import { makeHair } from "./hair";
import type { RevealState } from "./HeadReveal";

const U = {
  uMouse: { value: new THREE.Vector2(-9999, -9999) },
  uRadius: { value: 0 },
  uTime: { value: 0 },
  uCell: { value: 12 },
  uGlyphs: { value: null as THREE.Texture | null },
};

const CIRCLE = `
  vec2 dd = gl_FragCoord.xy - uMouse;
  float aa = atan(dd.y, dd.x);
  float rr = uRadius * (1.0 + 0.07 * sin(aa * 5.0 + uTime * 1.7) + 0.04 * sin(aa * 9.0 - uTime * 2.3));
  float inCircle = step(length(dd), rr);
`;
const HEAD = "uniform vec2 uMouse; uniform float uRadius; uniform float uTime;\n";

// the real person: only inside the circle
function human<T extends THREE.Material>(mat: T): T {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = HEAD + sh.fragmentShader.replace("void main() {", `void main() {${CIRCLE} if (inCircle < 0.5) discard;`);
  };
  return mat;
}

// 64 glyphs (digits, hex, symbols, a few katakana-like strokes drawn as Latin fallbacks) on an 8x8 atlas
function glyphAtlas() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff";
  x.font = "bold 52px ui-monospace, Menlo, Consolas, monospace";
  x.textAlign = "center";
  x.textBaseline = "middle";
  const chars = "0123456789ABCDEF{}<>[]()/\\=+-*#$%&;:!?01101001XYZ@^~|_ΣΔλπΩµ∑∫≈≠≤≥01";
  for (let i = 0; i < 64; i++) x.fillText(chars[i % chars.length], (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34);
  const t = new THREE.CanvasTexture(c);
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  return t;
}

// the code figure: everything outside the circle. Built on MeshNormalMaterial for its view-space normal,
// skinning and morph support; the output colour is replaced with glyph rain.
function codeMaterial() {
  const m = new THREE.MeshNormalMaterial();
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader =
      HEAD + "uniform float uCell; uniform sampler2D uGlyphs;\nfloat hsh(float n) { return fract(sin(n) * 43758.5453); }\n" +
      sh.fragmentShader
        .replace("void main() {", `void main() {${CIRCLE} if (inCircle > 0.5) discard;`)
        .replace(
          "gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );",
          `vec3 nv = normalize(normal);
          vec2 cell = floor(gl_FragCoord.xy / uCell);
          vec2 cuv = fract(gl_FragCoord.xy / uCell);
          float speed = 5.0 + 9.0 * hsh(cell.x * 1.71);
          float L = 18.0 + 22.0 * hsh(cell.x * 7.3);
          float headRow = mod(-uTime * speed + hsh(cell.x * 3.1) * 200.0, L);
          float d = mod(mod(cell.y, L) - headRow + L, L);          // rows above the falling head
          float trail = clamp(1.0 - d / (L * 0.7), 0.0, 1.0);
          float isHead = step(d, 0.99);
          float g = floor(hsh(cell.x * 13.1 + cell.y * 7.7 + floor(uTime * (2.0 + 6.0 * hsh(cell.y)))) * 64.0);
          vec2 guv = (vec2(mod(g, 8.0), 7.0 - floor(g / 8.0)) + vec2(cuv.x, cuv.y)) / 8.0;
          float a = texture2D(uGlyphs, guv).a;
          float shape = 0.25 + 0.75 * pow(max(nv.z, 0.0), 0.9);   // facing the camera = brighter
          float rim = pow(1.0 - max(nv.z, 0.0), 3.0);
          vec3 lime = vec3(0.83, 1.0, 0.17);
          vec3 col = mix(lime * 0.85, vec3(0.92, 1.0, 0.85), isHead) * a * (0.3 + 0.9 * trail) * shape;
          col += lime * (0.07 * shape + 0.45 * rim);              // faint body so the silhouette reads
          gl_FragColor = vec4(col, 1.0);`
        );
  };
  return m;
}

function useAvatar() {
  const { scene } = useGLTF(model("head"));
  return useMemo(() => {
    scene.updateMatrixWorld(true);
    const l = scene.getObjectByName("LeftEye")!.getWorldPosition(new THREE.Vector3());
    const r = scene.getObjectByName("RightEye")!.getWorldPosition(new THREE.Vector3());
    const head = scene.getObjectByName("Wolf3D_Head") as THREE.SkinnedMesh;
    const smile = head.morphTargetDictionary?.mouthSmile;
    if (smile !== undefined && head.morphTargetInfluences) head.morphTargetInfluences[smile] = 0.35;
    for (const n of ["Wolf3D_Beard", "Wolf3D_Headwear"]) {
      const o = scene.getObjectByName(n);
      if (o) o.visible = false;
    }
    if (!scene.getObjectByName("RudraHair")) {
      const hair = makeHair(head, l.clone().add(r).multiplyScalar(0.5));
      if (hair) head.parent!.add(hair);
    }
    const top = scene.getObjectByName("Wolf3D_Outfit_Top") as THREE.Mesh | undefined;
    if (top) top.material = new THREE.MeshStandardMaterial({ color: "#1d211a", roughness: 0.8 });
    // copy for the code figure (same pose and morphs), then mask both
    const code = cloneSkinned(scene);
    const cm = codeMaterial();
    code.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.frustumCulled = false;
      m.material = cm;
    });
    const ch = code.getObjectByName("Wolf3D_Head") as THREE.SkinnedMesh;
    if (smile !== undefined && ch.morphTargetInfluences) ch.morphTargetInfluences[smile] = 0.35;
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.frustumCulled = false;
      m.material = Array.isArray(m.material) ? m.material.map((x) => human(x)) : human(m.material);
    });
    return { scene, code, eyes: l.clone().add(r).multiplyScalar(0.5) };
  }, [scene]);
}

function Avatar() {
  const { scene, code, eyes } = useAvatar();
  return (
    <group position={[-eyes.x, -eyes.y, -eyes.z]}>
      <primitive object={scene} />
      <primitive object={code} />
    </group>
  );
}

function Rig({ state }: { state: React.MutableRefObject<RevealState> }) {
  const group = useRef<THREE.Group>(null!);
  const { size, gl, camera } = useThree();
  const r = useRef(0);
  useFrame((_, dt) => {
    const s = state.current;
    const dpr = gl.getPixelRatio();
    U.uTime.value += dt;
    U.uCell.value = Math.round(10 * dpr);
    let mx = s.mx, my = s.my;
    if (!s.inside || performance.now() - (s.at ?? 0) > 4000) {
      const t = U.uTime.value;
      mx = size.width * (0.5 + 0.12 * Math.sin(t * 0.8));
      my = size.height * (0.45 + 0.06 * Math.cos(t * 1.1));
    }
    U.uMouse.value.set(mx * dpr, (size.height - my) * dpr);
    const hover = Math.min(size.width, size.height) * 0.19 * dpr;
    const full = Math.hypot(size.width, size.height) * dpr * 1.1;
    const p = THREE.MathUtils.smoothstep(s.progress, 0.05, 0.55);
    const target = hover + (full - hover) * p;
    r.current += (target - r.current) * Math.min(1, dt * 7);
    U.uRadius.value = r.current;
    const nx = (mx / size.width) * 2 - 1;
    const ny = (my / size.height) * 2 - 1;
    const g = group.current;
    g.rotation.y += (nx * 0.38 - p * 0.35 - g.rotation.y) * Math.min(1, dt * 3);
    g.rotation.x += (ny * 0.16 - g.rotation.x) * Math.min(1, dt * 3);
    g.scale.setScalar(1 + s.progress * 0.12);
    camera.position.y = -0.06 - s.progress * 0.03;
  });
  return (
    <group ref={group}>
      <Avatar />
    </group>
  );
}

export default function HeadRevealCode({ state }: { state: React.MutableRefObject<RevealState> }) {
  useMemo(() => { if (!U.uGlyphs.value) U.uGlyphs.value = glyphAtlas(); }, []);
  useEffect(() => () => U.uMouse.value.set(-9999, -9999), []);
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 1.05], fov: 30, near: 0.01 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[-6, 5, 9]} intensity={2.2} color="#fff6e8" />
      <pointLight position={[0.5, 0.15, -0.3]} intensity={1.2} color="#d4ff2b" />
      <pointLight position={[-0.5, -0.1, 0.5]} intensity={0.4} color="#ffe2c8" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 8]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} color="#d4ff2b" position={[8, 0, 2]} scale={[2, 8, 1]} />
      </Environment>
      <Suspense fallback={null}>
        <Rig state={state} />
      </Suspense>
    </Canvas>
  );
}
