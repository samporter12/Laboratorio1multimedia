import { useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";

// ── Colores por grupo ──────────────────────────────────────────
const COLORS_A = ["#4488ff", "#ff4466", "#44ffaa"]; // Grupo A (rotación orbital)
const COLORS_B = ["#ffaa22", "#aa22ff", "#22ffee"]; // Grupo B (rebote vertical)

// ── GRUPO A: Rotación orbital alrededor del centro ─────────────
function GroupA({ clicked, onGroupClick }) {
  const groupRef = useRef();
  const [colors, setColors] = useState(COLORS_A);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.8;
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    if (onGroupClick) onGroupClick("A");
    // Cambia a colores aleatorios distintos
    setColors([
      `hsl(${Math.random() * 360}, 80%, 60%)`,
      `hsl(${Math.random() * 360}, 80%, 60%)`,
      `hsl(${Math.random() * 360}, 80%, 60%)`,
    ]);
  };

  return (
    <group ref={groupRef} position={[-3, 0, 0]} onClick={handleClick}>
      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 1.2, 0, Math.sin(angle) * 1.2]}>
            <boxGeometry args={[0.6, 0.6, 0.6]} />
            <meshStandardMaterial color={colors[i]} />
          </mesh>
        );
      })}
      {/* Etiqueta */}
      <Html center position={[0, 1.8, 0]} style={{ pointerEvents: "none" }}>
        <div
          style={{
            color: "#4488ff",
            fontFamily: "monospace",
            fontSize: 13,
            background: "rgba(0,0,0,0.6)",
            padding: "2px 10px",
            borderRadius: 6,
            whiteSpace: "nowrap",
          }}
        >
          Grupo A · Orbital
        </div>
      </Html>
    </group>
  );
}

// ── GRUPO B: Rebote vertical (ola) ────────────────────────────
function GroupB({ onGroupClick }) {
  const [colors, setColors] = useState(COLORS_B);

  const handleClick = (e) => {
    e.stopPropagation();
    if (onGroupClick) onGroupClick("B");
    setColors([
      `hsl(${Math.random() * 360}, 80%, 60%)`,
      `hsl(${Math.random() * 360}, 80%, 60%)`,
      `hsl(${Math.random() * 360}, 80%, 60%)`,
    ]);
  };

  return (
    <group position={[3, 0, 0]} onClick={handleClick}>
      {[0, 1, 2].map((i) => (
        <BounceShape key={i} index={i} color={colors[i]} />
      ))}
      {/* Etiqueta */}
      <Html center position={[0, 1.8, 0]} style={{ pointerEvents: "none" }}>
        <div
          style={{
            color: "#ffaa22",
            fontFamily: "monospace",
            fontSize: 13,
            background: "rgba(0,0,0,0.6)",
            padding: "2px 10px",
            borderRadius: 6,
            whiteSpace: "nowrap",
          }}
        >
          Grupo B · Ola
        </div>
      </Html>
    </group>
  );
}

function BounceShape({ index, color }) {
  const meshRef = useRef();

  useFrame(({ clock }) => {
    if (meshRef.current) {
      // Cada esfera rebota con desfase de fase
      meshRef.current.position.y =
        Math.sin(clock.getElapsedTime() * 2 + (index * Math.PI * 2) / 3) * 0.8;
    }
  });

  const x = (index - 1) * 1.1; // -1.1, 0, 1.1

  return (
    <mesh ref={meshRef} position={[x, 0, 0]}>
      <sphereGeometry args={[0.4, 32, 32]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// ── ESCENA PRINCIPAL ──────────────────────────────────────────
function Lab4() {
  const [lastClicked, setLastClicked] = useState(null);

  return (
    <div style={{ width: "100%", height: "100%", background: "#080c14" }}>
      {/* HUD */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          display: "flex",
          gap: 16,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.7)",
            color: "#aaa",
            padding: "8px 20px",
            borderRadius: 8,
            fontFamily: "monospace",
            fontSize: 13,
            border: "1px solid #333",
          }}
        >
          🖱️ Haz clic sobre cada grupo para cambiar sus colores
        </div>
        {lastClicked && (
          <div
            style={{
              background: "rgba(0,0,0,0.7)",
              color: lastClicked === "A" ? "#4488ff" : "#ffaa22",
              padding: "8px 20px",
              borderRadius: 8,
              fontFamily: "monospace",
              fontSize: 13,
              border: `1px solid ${lastClicked === "A" ? "#4488ff" : "#ffaa22"}`,
            }}
          >
            ✓ Grupo {lastClicked} actualizado
          </div>
        )}
      </div>

      <Canvas camera={{ position: [0, 3, 8], fov: 55 }} style={{ width: "100%", height: "100%" }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
        <pointLight position={[-5, 3, -3]} intensity={0.5} color="#4488ff" />
        <pointLight position={[5, 3, -3]} intensity={0.5} color="#ffaa22" />

        {/* Plano base */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#111" />
        </mesh>

        <GroupA onGroupClick={setLastClicked} />
        <GroupB onGroupClick={setLastClicked} />

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}

export default Lab4;
