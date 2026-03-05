import { useState, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Html } from "@react-three/drei";

/*
  INSTRUCCIONES DE CONFIGURACIÓN:
  1. Descarga un modelo compuesto desde https://poly.pizza/
  2. Coloca el archivo .glb en /public/models/modelo_lab2.glb
  3. Ajusta el nombre de la malla interactiva en INTERACTIVE_MESH_NAME
     (usa console.log para ver los nombres: scene.traverse(o => console.log(o.name)))
*/

const MODEL_PATH = "/models/Bridge.glb";
const INTERACTIVE_MESH_NAME = "Bridge"; // ← cambia por el nombre real de la malla

function SceneModel({ brightnessOn, setBrightnessOn }) {
  const { scene } = useGLTF(MODEL_PATH);
  const [hovered, setHovered] = useState(false);

  // Recorre el modelo buscando la malla interactiva para resaltarla
  scene.traverse((object) => {
    if (object.isMesh) {
      if (object.name === INTERACTIVE_MESH_NAME) {
        object.material = object.material.clone();
        object.material.emissive.set(hovered ? "#e7c88c" : "#000000");
        object.material.emissiveIntensity = hovered ? 0.3 : 0;
      }
    }
  });

  return (
    <primitive
      object={scene}
      scale={[1, 1, 1]}
      position={[0, -1, 0]}
      onClick={(e) => {
        e.stopPropagation();
        // Solo reacciona si se hizo clic sobre la malla interactiva
        if (e.object.name === INTERACTIVE_MESH_NAME) {
          setBrightnessOn((prev) => !prev);
        }
      }}
      onPointerOver={(e) => {
        if (e.object.name === INTERACTIVE_MESH_NAME) {
          setHovered(true);
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
    />
  );
}

function Lab2() {
  const [brightnessOn, setBrightnessOn] = useState(false);

  return (
    <div style={{ width: "100%", height: "100%", background: "#111" }}>
      {/* Estado de iluminación */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          background: "rgba(0,0,0,0.75)",
          color: brightnessOn ? "#ffcc44" : "#aaa",
          padding: "8px 24px",
          borderRadius: 8,
          fontFamily: "monospace",
          fontSize: 14,
          pointerEvents: "none",
          transition: "color 0.4s",
          border: `1px solid ${brightnessOn ? "#ffcc44" : "#333"}`,
        }}
      >
        {brightnessOn
          ? "💡 Segunda luz ACTIVADA — haz clic de nuevo para apagar"
          : "🌑 Iluminación tenue — haz clic sobre la malla interactiva"}
      </div>

      <Canvas
        camera={{ position: [3, 3, 5], fov: 55 }}
        style={{ width: "100%", height: "100%" }}
      >
        {/* Luz ambiental tenue (siempre activa) */}
        <ambientLight intensity={0.2} />

        {/* Luz direccional base (tenue) */}
        <directionalLight position={[2, 4, 2]} intensity={0.4} color="#ffffff" />

        {/* Segunda luz que se activa con el clic */}
        {brightnessOn && (
          <>
            <pointLight
              position={[0, 5, 0]}
              intensity={200}
              color="#ffe8aa"
              distance={20}
            />
            <spotLight
              position={[-4, 6, 4]}
              angle={0.4}
              penumbra={0.5}
              intensity={2}
              color="#ffffff"
              castShadow
            />
          </>
        )}

        <SceneModel brightnessOn={brightnessOn} setBrightnessOn={setBrightnessOn} />

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}

export default Lab2;
