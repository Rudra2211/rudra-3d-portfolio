import React from "react";
import ReactDOM from "react-dom/client";

import { useGLTF } from "@react-three/drei";
import App from "./App";

// Draco decoder served locally (Naresh keycaps + folio-2019 car are Draco GLBs)
useGLTF.setDecoderPath(`${import.meta.env.BASE_URL}draco/`);
import "./globals.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
