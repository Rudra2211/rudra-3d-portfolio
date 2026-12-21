// Procedural hair for the stock avatar (which is bald under its hat): a dark scalp shell for
// density plus ~3,600 tapered strand clumps with root-to-tip colour, styled as a textured crop
// with a lifted, swept-back front. Everything is rigidly skinned to the Head bone.
import * as THREE from "three";

export function makeHair(head: THREE.SkinnedMesh, eyes: THREE.Vector3) {
  const g = head.geometry;
  const pos = g.attributes.position, nor = g.attributes.normal;
  const index = g.index;
  const headBone = head.skeleton.bones.findIndex((b) => b.name === "Head");
  if (!index || !nor || headBone < 0) return null;
  g.computeBoundingBox();
  const bb = g.boundingBox!;
  const zBack = bb.min.z, zFront = bb.max.z, top = bb.max.y;
  const ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const front = (p: THREE.Vector3) => (p.z - zBack) / (zFront - zBack);
  // hairline height at a point: low nape, sideburns, clear of the ears, forehead
  const line = (p: THREE.Vector3) => {
    const f = front(p);
    let h = lerp(-0.07, 0.0, ss(f, 0.22, 0.42));
    h = lerp(h, 0.05, ss(f, 0.7, 0.86) * (1 - 0.55 * ss(Math.abs(p.x), 0.04, 0.075)));
    const ear = ss(Math.abs(p.x), 0.062, 0.078) * ss(f, 0.36, 0.42) * (1 - ss(f, 0.5, 0.56));
    return eyes.y + Math.max(h, lerp(h, 0.03, ear));
  };

  // scalp triangles, subdivided twice so the cut along the hairline is smooth
  type V = { p: THREE.Vector3; n: THREE.Vector3 };
  const vert = (i: number): V => ({
    p: new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)),
    n: new THREE.Vector3(nor.getX(i), nor.getY(i), nor.getZ(i)).normalize(),
  });
  const mid = (a: V, b: V): V => ({ p: a.p.clone().add(b.p).multiplyScalar(0.5), n: a.n.clone().add(b.n).normalize() });
  let tris: V[][] = [];
  for (let t = 0; t < index.count; t += 3) {
    const tri = [vert(index.getX(t)), vert(index.getX(t + 1)), vert(index.getX(t + 2))];
    if (tri.some((v) => v.p.y > eyes.y - 0.09)) tris.push(tri);
  }
  for (let k = 0; k < 2; k++) {
    tris = tris.flatMap(([a, b, c]) => {
      const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
      return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]];
    });
  }
  const centroid = (t: V[]) => t[0].p.clone().add(t[1].p).add(t[2].p).multiplyScalar(1 / 3);
  tris = tris.filter((t) => centroid(t).y > line(centroid(t)));

  const P: number[] = [], N: number[] = [], C: number[] = [], idx: number[] = [];
  const root = new THREE.Color("#0b0806"), tip = new THREE.Color("#2e2118"), mid1 = new THREE.Color("#17110c");
  const push = (p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color) => {
    P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); C.push(c.r, c.g, c.b);
    return P.length / 3 - 1;
  };

  // 1) scalp shell, very dark, sits just above the skin so no scalp shows between clumps
  for (const t of tris) {
    const ids = t.map((v) => push(v.p.clone().addScaledVector(v.n, 0.003 + 0.004 * ss(v.p.y, eyes.y + 0.04, top)), v.n, root));
    idx.push(...ids);
  }

  // 2) strand clumps, area-weighted over the scalp
  const areas = tris.map((t) => new THREE.Triangle(t[0].p, t[1].p, t[2].p).getArea());
  const total = areas.reduce((a, b) => a + b, 0);
  const COUNT = 3600;
  const crown = new THREE.Vector3(0, top - 0.01, zBack + (zFront - zBack) * 0.35);
  for (let k = 0; k < COUNT; k++) {
    // pick a triangle by area, then a point in it
    let r = rnd() * total, ti = 0;
    while (r > areas[ti] && ti < areas.length - 1) r -= areas[ti++];
    const [a, b, c] = tris[ti];
    let u = rnd(), v = rnd();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const p = a.p.clone().multiplyScalar(1 - u - v).addScaledVector(b.p, u).addScaledVector(c.p, v);
    const n = a.n.clone().multiplyScalar(1 - u - v).addScaledVector(b.n, u).addScaledVector(c.n, v).normalize();
    const f = front(p);
    const rel = p.y - eyes.y;
    // comb direction: front sweeps up and back, top flows back, sides and back fall down and back
    const fromCrown = p.clone().sub(crown).setY(0).normalize();
    let dir: THREE.Vector3;
    if (f > 0.62 && rel > 0.035) dir = new THREE.Vector3(fromCrown.x * 0.3, 0.5, -0.85);
    else if (rel > 0.075) dir = new THREE.Vector3(fromCrown.x * 0.5, -0.1, -1);
    else dir = new THREE.Vector3(fromCrown.x * 0.35, -1, -0.35);
    dir.addScaledVector(fromCrown, 0.25).add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.3));
    const t = dir.addScaledVector(n, -dir.dot(n)).normalize(); // tangent along the scalp
    const quiff = ss(f, 0.62, 0.85) * ss(rel, 0.035, 0.07);
    const sides = 1 - ss(rel, 0.02, 0.07);
    const len = (0.022 + 0.022 * rnd()) * (1 + 0.6 * quiff) * (1 - 0.55 * sides);
    const lift = (0.006 + 0.008 * rnd()) * (1 + 1.0 * quiff) * (1 - 0.7 * sides);
    const width = (0.008 + 0.007 * rnd()) * (1 - 0.25 * sides);
    const side = new THREE.Vector3().crossVectors(t, n).normalize();
    const shade = 0.8 + 0.35 * rnd();
    const SEG = 4;
    let prev: number[] | null = null;
    for (let s = 0; s <= SEG; s++) {
      const q = s / SEG;
      // rises off the scalp, then lies back down toward the tip
      const h = 0.003 + lift * Math.sin(q * Math.PI * 0.85);
      const ctr = p.clone().addScaledVector(t, len * q).addScaledVector(n, h);
      const w = width * (1 - q) * (0.6 + 0.4 * Math.sin((q + 0.15) * Math.PI));
      const col = (q < 0.5 ? root.clone().lerp(mid1, q * 2) : mid1.clone().lerp(tip, (q - 0.5) * 2)).multiplyScalar(shade);
      const nn = n.clone().addScaledVector(t, -0.3).normalize();
      const L = push(ctr.clone().addScaledVector(side, -w), nn, col);
      const R = push(ctr.clone().addScaledVector(side, w), nn, col);
      if (prev) idx.push(prev[0], prev[1], L, prev[1], R, L);
      prev = [L, R];
    }
  }

  const count = P.length / 3;
  const hg = new THREE.BufferGeometry();
  hg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  hg.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  hg.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  const SI = new Uint16Array(count * 4), SW = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { SI[i * 4] = headBone; SW[i * 4] = 1; }
  hg.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4));
  hg.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
  hg.setIndex(idx);
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide,
    sheen: 0.25, sheenColor: new THREE.Color("#3d2c20"), sheenRoughness: 0.5, specularIntensity: 0.35,
  });
  const hair = new THREE.SkinnedMesh(hg, mat);
  hair.name = "RudraHair";
  hair.frustumCulled = false;
  hair.bind(head.skeleton, head.bindMatrix);
  return hair;
}
