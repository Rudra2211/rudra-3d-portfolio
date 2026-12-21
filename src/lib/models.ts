// 3D models. In the hosted build (VITE_ARTIFACT=1) they are served as artifact assets,
// because the host does not serve .glb/.gltf files; locally they come from public/.
const LOCAL: Record<string, string> = {
  head: "head/avatar.glb",
  quest: "head/quest.glb",
  desktop_pc: "desktop_pc/scene.gltf",
  planet: "planet/scene.gltf",
  keycaps: "assets/keyboard/keycaps.glb",
  "bongo-frames": "assets/keyboard/bongo-frames.glb",
  chassis: "folio/car/chassis.glb",
  wheel: "folio/car/wheel.glb",
  antena: "folio/car/antena.glb",
  backLightsBrake: "folio/car/backLightsBrake.glb",
  cone: "folio/props/cone.glb",
  bowlingPin: "folio/props/bowlingPin.glb",
  brick: "folio/props/brick.glb",
  bowlingBall: "folio/props/bowlingBall.glb",
};
const BLOB: Record<string, string> = {
  head: "e089b007d75f1264dc24c7611949ded9",
  quest: "0d6582d0589f6780a095d010b711ab7c",
  desktop_pc: "581da974c34eb3b39a9a9e8b140100ba",
  planet: "84dd2a822b3f2aa8bcbba59e03543cfe",
  keycaps: "a74f9956ac5c70da9d2efec3df7aca9a",
  "bongo-frames": "03a386b987a3b5b78ca6bac3f7b5de01",
  chassis: "36d516b2226182ccb3af8a8ad5da75d6",
  wheel: "0a4f48ab18479c76e586f66fcced14dc",
  antena: "222e96f96019304ceb3152320cdf707b",
  backLightsBrake: "a43c0f7e61cddae4e60ab5f201fc6559",
  cone: "2a5880dc8612ffca61a6882e83e72c7e",
  bowlingPin: "4aedc52463d61d5bae6d89f94a9bb6f2",
  brick: "25e0cef2e9d71f8d1822634698c5db63",
  bowlingBall: "912cd93be2ea029c9b9468acd123cb76",
};

// VITE_BLOBS (JSON) overrides asset ids, for preview copies of the site hosted as a separate artifact
const OVERRIDE: Record<string, string> = import.meta.env.VITE_BLOBS ? JSON.parse(import.meta.env.VITE_BLOBS) : {};

export const model = (name: keyof typeof LOCAL) =>
  import.meta.env.VITE_ARTIFACT === "1" ? `/_blob/${OVERRIDE[name] ?? BLOB[name]}` : `${import.meta.env.BASE_URL}${LOCAL[name]}`;
