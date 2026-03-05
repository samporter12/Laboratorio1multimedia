import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, useEnvironment } from "@react-three/drei";
import * as THREE from "three";

/*
  INSTRUCCIONES DE CONFIGURACIÓN:
  1. Descarga un HDRI desde https://polyhaven.com/hdris (formato .hdr, resolución 1k o 2k)
  2. Coloca el archivo en /public/hdri/entorno.hdr
  3. Cambia HDR_PATH si usas otro nombre de archivo
  
  Diferencia con Cubemaps:
  - Cubemap: 6 imágenes separadas (cara de un cubo)
  - HDRI:    1 imagen 360° de alto rango dinámico (más realista, más información de luz)
*/

const HDR_PATH = "/hdri/suburban_garden_4k.hdr";

function RotatingSphere() {
  const meshRef = useRef();

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.3;
  });

  return (
    <mesh ref={meshRef} castShadow>
      <sphereGeometry args={[1.2, 64, 64]} />
      <meshStandardMaterial
        metalness={1}
        roughness={0.05}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

function ChromeCube() {
  const meshRef = useRef();

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.4;
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={[3, 0, 0]} castShadow>
      <boxGeometry args={[1.2, 1.2, 1.2]} />
      <meshStandardMaterial
        metalness={0.9}
        roughness={0.1}
        color="#cccccc"
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

function GlassTorus() {
  const meshRef = useRef();

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.5) * 0.5;
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <mesh ref={meshRef} position={[-3, 0, 0]} castShadow>
      <torusGeometry args={[0.8, 0.3, 32, 100]} />
      <meshPhysicalMaterial
        metalness={0}
        roughness={0}
        transmission={1}
        thickness={0.5}
        ior={1.5}
        envMapIntensity={1}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}

function HDRIScene() {
  return (
    <>
      {/* El Environment con preset o archivo HDR proporciona tanto iluminación como fondo */}
      <Environment
        files={HDR_PATH}
        background
        backgroundBlurriness={0.02}
      />

      {/* Luz ambiental sutil para objetos no metálicos */}
      <ambientLight intensity={0.1} />

      {/* Objetos que reflejan el HDRI */}
      <RotatingSphere />
      <ChromeCube />
      <GlassTorus />

      {/* Plano base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial
          metalness={0.5}
          roughness={0.2}
          color="#888"
          envMapIntensity={0.8}
        />
      </mesh>
    </>
  );
}

function Lab5() {
  return (
    <div style={{ width: "100%", height: "100%", background: "#000" }}>
      {/* Info panel */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          zIndex: 10,
          background: "rgba(0,0,0,0.75)",
          color: "#eee",
          padding: "12px 18px",
          borderRadius: 10,
          fontFamily: "monospace",
          fontSize: 12,
          lineHeight: 1.7,
          border: "1px solid #333",
          maxWidth: 280,
        }}
      >
        <div style={{ color: "#88ccff", marginBottom: 6, fontSize: 13, fontWeight: "bold" }}>
          🌐 HDRI Environment Map
        </div>
        <div>• Una imagen 360° de alto rango dinámico</div>
        <div>• Proporciona iluminación ambiental realista</div>
        <div>• Los objetos reflejan el entorno completo</div>
        <div style={{ marginTop: 8, color: "#aaa" }}>
          HDR: <span style={{ color: "#88ccff" }}>polyhaven.com</span>
        </div>
      </div>

      <Canvas
        shadows
        camera={{ position: [0, 2, 7], fov: 60 }}
        style={{ width: "100%", height: "100%" }}
        gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
      >
        <Suspense fallback={null}>
          <HDRIScene />
        </Suspense>
        <OrbitControls makeDefault autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}

export default Lab5;
