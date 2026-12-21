import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Decal, Float, Preload, useTexture } from "@react-three/drei";

import { technologies } from "../../constants";

// ladunjexa/adrianhajdin's decal "tech balls", all drawn in ONE canvas instead of one each,
// so the page stays under the browser's limit on WebGL contexts.
const Ball = ({ imgUrl, position }: { imgUrl: string; position: [number, number, number] }) => {
  const [decal] = useTexture([imgUrl]);
  return (
    <Float speed={1.75} rotationIntensity={1} floatIntensity={2} position={position}>
      <mesh castShadow receiveShadow scale={0.62}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#fff8eb" polygonOffset polygonOffsetFactor={-5} flatShading />
        <Decal position={[0, 0, 1]} rotation={[2 * Math.PI, 0, 6.25]} scale={1} map={decal} />
      </mesh>
    </Float>
  );
};

const TechBalls = () => {
  const [cols, setCols] = useState(6);
  useEffect(() => {
    const update = () => setCols(window.innerWidth < 640 ? 3 : window.innerWidth < 1024 ? 4 : 6);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const rows = Math.ceil(technologies.length / cols);
  return (
    <div style={{ height: rows * 150 }} className="w-full">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 10], fov: 30 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[0, 0, 5]} intensity={1.6} />
        <Suspense fallback={null}>
          {technologies.map((t, i) => {
            const r = Math.floor(i / cols);
            const inRow = Math.min(cols, technologies.length - r * cols);
            const c = i % cols;
            return <Ball key={t.name} imgUrl={t.icon} position={[(c - (inRow - 1) / 2) * 1.75, ((rows - 1) / 2 - r) * 1.85, 0]} />;
          })}
        </Suspense>
        <Preload all />
      </Canvas>
    </div>
  );
};

export default TechBalls;
