import { useState, useEffect, useRef, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";

/*
  Modelo:   public/assets/Bomb.glb
  Texturas: public/texturas/textura1.jpg
            public/texturas/textura2.jpg

  Al hacer clic sobre la bomba alterna entre las dos texturas.
  useGLTF carga el modelo y aplicamos las texturas sobre todas
  sus mallas con THREE.TextureLoader.
*/

const MODEL_URL = "/models/Bomb.glb";
const TEXTURE_URLS = [
  "/textures/texture1.jpg",
  "/textures/texture2.jpg",
];

const loader = new THREE.TextureLoader();
const preloadedTextures = TEXTURE_URLS.map((url) => loader.load(url));

function BombModel() {
  const { scene } = useGLTF(MODEL_URL);
  const [texIndex, setTexIndex] = useState(0);

  // Aplica la textura actual a todas las mallas del modelo
  useEffect(() => {
    const tex = preloadedTextures[texIndex];
    tex.flipY = false; // necesario para modelos GLTF
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = obj.material.clone();
        obj.material.map = tex;
        obj.material.needsUpdate = true;
      }
    });
  }, [scene, texIndex]);

  return (
    <primitive
      object={scene}
      scale={[1, 1, 1]}
      castShadow
      onClick={(e) => {
        e.stopPropagation();
        setTexIndex((prev) => (prev + 1) % TEXTURE_URLS.length);
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "default")}
    />
  );
}

// Preload para evitar parpadeo inicial
useGLTF.preload(MODEL_URL);

// ── Escena Lab1 ───────────────────────────────────────────────
function Lab1() {
  return (
    <div style={{ width: "100%", height: "100%", background: "#0a0a0a" }}>
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          background: "rgba(0,0,0,0.75)",
          color: "#fff",
          padding: "8px 24px",
          borderRadius: 8,
          fontFamily: "monospace",
          fontSize: 14,
          pointerEvents: "none",
          border: "1px solid #333",
          whiteSpace: "nowrap",
        }}
      >
        💣 Clic sobre la bomba para cambiar textura · Arrastra para orbitar
      </div>

      <Canvas
        shadows
        camera={{ position: [0, 2, 5], fov: 55 }}
        style={{ width: "100%", height: "100%" }}
      >
        {/* Iluminación ambiental */}
        <ambientLight intensity={0.4} />

        {/* Iluminación direccional principal */}
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.5}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        {/* Luz de relleno */}
        <directionalLight position={[-4, 2, -4]} intensity={0.3} color="#88aaff" />

        {/* Plano de sombras */}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial opacity={0.35} />
        </mesh>

        <Suspense fallback={null}>
          <BombModel />
        </Suspense>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}

export default Lab1;
