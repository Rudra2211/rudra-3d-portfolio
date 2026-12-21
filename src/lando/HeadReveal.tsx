// Hero person: Ready Player Me avatar from the three.js examples.
// The VR headset is drawn only inside a wobbling circle around the cursor, the way
// landonorris.com reveals Lando's helmet; scrolling grows the circle until the headset is fully on.
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { model } from "../lib/models";
import { makeHair } from "./hair";


export type RevealState = { mx: number; my: number; inside: boolean; progress: number; touch: boolean; at?: number };

// Shared uniforms: every headset material reads the same objects.
const U = {
  uMouse: { value: new THREE.Vector2(-9999, -9999) },
  uRadius: { value: 0 },
  uTime: { value: 0 },
};

function masked<T extends THREE.Material>(mat: T): T {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader =
      "uniform vec2 uMouse; uniform float uRadius; uniform float uTime;\n" +
      sh.fragmentShader.replace(
        "void main() {",
        `void main() {
          vec2 dd = gl_FragCoord.xy - uMouse;
          float aa = atan(dd.y, dd.x);
          float rr = uRadius * (1.0 + 0.07 * sin(aa * 5.0 + uTime * 1.7) + 0.04 * sin(aa * 9.0 - uTime * 2.3));
          if (length(dd) > rr) discard;`
      );
  };
  return mat;
}

// Ready Player Me avatar from the three.js examples: eyes open, beard, clothes, a smile morph.
function useAvatar() {
  const { scene } = useGLTF(model("head"));
  return useMemo(() => {
    scene.updateMatrixWorld(true);
    const l = scene.getObjectByName("LeftEye")!.getWorldPosition(new THREE.Vector3());
    const r = scene.getObjectByName("RightEye")!.getWorldPosition(new THREE.Vector3());
    const head = scene.getObjectByName("Wolf3D_Head") as THREE.SkinnedMesh;
    const smile = head.morphTargetDictionary?.mouthSmile;
    if (smile !== undefined && head.morphTargetInfluences) head.morphTargetInfluences[smile] = 0.35;
    // drop the moustache and the fedora (it would poke through the headset strap)
    for (const n of ["Wolf3D_Beard", "Wolf3D_Headwear"]) {
      const o = scene.getObjectByName(n);
      if (o) o.visible = false;
    }
    // the sample avatar is bald under its hat: grow short dark hair from the scalp of the head mesh
    if (!scene.getObjectByName("RudraHair")) {
      const hair = makeHair(head, l.clone().add(r).multiplyScalar(0.5));
      if (hair) head.parent!.add(hair);
    }
    // modern look: the period suit becomes a plain dark jacket
    const top = scene.getObjectByName("Wolf3D_Outfit_Top") as THREE.Mesh | undefined;
    if (top) top.material = new THREE.MeshStandardMaterial({ color: "#1d211a", roughness: 0.8 });
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.frustumCulled = false;
    });
    return { scene, eyes: l.clone().add(r).multiplyScalar(0.5), spacing: l.distanceTo(r) };
  }, [scene]);
}

function Avatar() {
  const { scene, eyes, spacing } = useAvatar();
  // Headset geometry below is authored for a head whose eyes are 0.658 apart at (0, 0.26, 0.24).
  const k = spacing / 0.658;
  return (
    <group position={[-eyes.x, -eyes.y, -eyes.z]}>
      <primitive object={scene} />
      <group position={[eyes.x, eyes.y - 0.26 * k, eyes.z - 0.24 * k]} scale={k}>
        <Headset />
      </group>
    </group>
  );
}

// Real Oculus Quest model ("Oculus Quest VR Headset" by blackcube4, CC BY 4.0, via Objaverse).
// Fitted to the head units used here: head ~1.9 wide, eyes at y 0.26, face toward +z.
function Headset() {
  const { scene } = useGLTF(model("quest"));
  const fitted = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.frustumCulled = false;
      m.material = Array.isArray(m.material) ? m.material.map((x) => masked(x.clone())) : masked(m.material.clone());
    });
    root.updateMatrixWorld(true);
    // size and place by the front visor so the strap can wrap the head
    const front = new THREE.Box3();
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !Array.isArray(m.material) && m.material.name === "Quest_Front") front.expandByObject(m);
    });
    const box = front.isEmpty() ? new THREE.Box3().setFromObject(root) : front;
    const size = box.getSize(new THREE.Vector3());
    const k = 2.02 / size.x;
    const c = box.getCenter(new THREE.Vector3());
    return { root, k, offset: new THREE.Vector3(-c.x * k, 0.27 - c.y * k, 1.02 - box.max.z * k) };
  }, [scene]);
  return (
    <group position={fitted.offset} scale={fitted.k}>
      <primitive object={fitted.root} />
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
    let mx = s.mx, my = s.my;
    // drift when no pointer is over the hero, or it has been still for 4s
    if (!s.inside || performance.now() - (s.at ?? 0) > 4000) {
      // no cursor over the hero (touch screens, VR browsers, idle): the circle drifts over the face on its own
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
    const zoom = 1 + s.progress * 0.12;
    g.scale.setScalar(zoom);
    camera.position.y = -0.06 - s.progress * 0.03;
  });
  return (
    <group ref={group}>
      <Avatar />
    </group>
  );
}

export default function HeadReveal({ state }: { state: React.MutableRefObject<RevealState> }) {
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
