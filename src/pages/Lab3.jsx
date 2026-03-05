import { useState, useRef, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import * as THREE from "three";

// ── URLs de texturas desde threejs.org ───────────────────────
const BASE_MAP_URL     = "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg";
const ALPHA_MAP_URL    = "https://threejs.org/examples/textures/planets/earth_specular_2048.jpg";
const EMISSIVE_MAP_URL = "https://threejs.org/examples/textures/planets/earth_lights_2048.png";

// Notas musicales flotantes
function MusicalNote({ position, onDone }) {
  const meshRef = useRef();
  const startY = position[1];
  const age = useRef(0);

  useFrame((_, delta) => {
    age.current += delta;
    if (meshRef.current) {
      meshRef.current.position.y = startY + age.current * 1.5;
      meshRef.current.position.x += Math.sin(age.current * 3) * 0.01;
      meshRef.current.material.opacity = Math.max(0, 1 - age.current / 2);
      meshRef.current.rotation.z += delta * 2;
    }
    if (age.current > 2) onDone();
  });

  // Símbolo de nota con ShapeGeometry
  const shape = new THREE.Shape();
  shape.ellipse(0, 0, 0.12, 0.08, 0, Math.PI * 2);

  return (
    <mesh ref={meshRef} position={position}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial
        color="#ff88ff"
        transparent
        opacity={1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Genera un tono simple con Web Audio API
function playNote(frequency = 440) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  } catch (e) {
    console.warn("Web Audio API no disponible", e);
  }
}

const NOTE_FREQUENCIES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];

function TexturedSphere({ onNoteSpawn }) {
  const meshRef = useRef();

  const textures = useTexture({
    map:         BASE_MAP_URL,
    alphaMap:    ALPHA_MAP_URL,
    emissiveMap: EMISSIVE_MAP_URL,
  });

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.3;
    }
  });

  const handleClick = useCallback(
    (e) => {
      e.stopPropagation();
      // Genera 5 notas alrededor del punto de clic
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const r = 0.5 + Math.random() * 0.5;
        onNoteSpawn([
          e.point.x + Math.cos(angle) * r * 0.5,
          e.point.y + Math.random() * 0.3,
          e.point.z + Math.sin(angle) * r * 0.5,
        ]);
      }
      const freq = NOTE_FREQUENCIES[Math.floor(Math.random() * NOTE_FREQUENCIES.length)];
      playNote(freq);
    },
    [onNoteSpawn]
  );

  return (
    <mesh ref={meshRef} onClick={handleClick}>
      <sphereGeometry args={[1.5, 64, 64]} />
      <meshStandardMaterial
        map={textures.map}
        alphaMap={textures.alphaMap}
        emissiveMap={textures.emissiveMap}
        emissive={new THREE.Color("#ffdd44")}
        emissiveIntensity={7}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function Scene() {
  const [notes, setNotes] = useState([]);
  const idRef = useRef(0);

  const spawnNote = useCallback((pos) => {
    const id = idRef.current++;
    setNotes((prev) => [...prev, { id, position: pos }]);
  }, []);

  const removeNote = useCallback((id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} />
      <pointLight position={[-3, 3, -3]} intensity={0.8} color="#aa44ff" />

      <TexturedSphere onNoteSpawn={spawnNote} />

      {notes.map((note) => (
        <MusicalNote
          key={note.id}
          position={note.position}
          onDone={() => removeNote(note.id)}
        />
      ))}
    </>
  );
}

function Lab3() {
  return (
    <div style={{ width: "100%", height: "100%", background: "#0d001a" }}>
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          background: "rgba(0,0,0,0.7)",
          color: "#dd88ff",
          padding: "8px 24px",
          borderRadius: 8,
          fontFamily: "monospace",
          fontSize: 14,
          pointerEvents: "none",
          border: "1px solid #6600aa",
        }}
      >
        🎵 Haz clic sobre la esfera para generar notas musicales
      </div>

      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        style={{ width: "100%", height: "100%" }}
      >
        <Scene />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}

export default Lab3;
