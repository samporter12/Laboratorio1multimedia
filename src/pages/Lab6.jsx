import { useState, useRef, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Html } from "@react-three/drei";
import * as THREE from "react";
import * as THREEjs from "three";

/*
  INSTRUCCIONES DE CONFIGURACIÓN:
  1. Busca "Living Room" en https://poly.pizza/ y descarga el modelo .glb
  2. Coloca el archivo en: /public/models/living_room.glb
  3. Coloca un video en:   /public/videos/video_tv.mp4
  4. Coloca un audio en:   /public/audio/audio_sala.mp3
  
  Para identificar las mallas exactas del modelo, agrega este código temporalmente:
    scene.traverse(o => { if(o.isMesh) console.log(o.name) })
  Luego actualiza TV_MESH_NAME y SOUND_MESH_NAME con los nombres correctos.
*/

const MODEL_PATH   = "/models/scene.glb";
const VIDEO_PATH   = "/videos/video.mp4";
const AUDIO_PATH   = "/sounds/ambiente.mp3";

// ← Ajusta estos nombres con los reales del modelo
const TV_MESH_NAME    = "Box";
const SOUND_MESH_NAME = "Node-Mesh_5";

// ── Video Texture para la pantalla del TV ──────────────────────
function useVideoTexture(url) {
  const videoRef = useRef(null);
  const textureRef = useRef(null);

  if (!videoRef.current) {
    const video = document.createElement("video");
    video.src = url;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.play().catch(() => {});
    videoRef.current = video;
    textureRef.current = new THREEjs.VideoTexture(video);
    textureRef.current.colorSpace = THREEjs.SRGBColorSpace;
  }

  useEffect(() => {
    return () => {
      videoRef.current?.pause();
    };
  }, []);

  return textureRef.current;
}

// ── Modelo Living Room ─────────────────────────────────────────
function LivingRoomModel({ audioPlaying, setAudioPlaying }) {
  const { scene } = useGLTF(MODEL_PATH);
  const videoTexture = useVideoTexture(VIDEO_PATH);
  const [hoveredMesh, setHoveredMesh] = useState(null);

  // Aplica la textura de video a la pantalla del TV
  useEffect(() => {
    scene.traverse((object) => {
      if (object.isMesh && object.name === TV_MESH_NAME) {
        object.material = new THREEjs.MeshBasicMaterial({ map: videoTexture });
      }
    });
  }, [scene, videoTexture]);

  const handleClick = (e) => {
    e.stopPropagation();
    if (e.object.name === SOUND_MESH_NAME) {
      setAudioPlaying((prev) => !prev);
    }
  };

  const handlePointerOver = (e) => {
    if (e.object.name === SOUND_MESH_NAME) {
      setHoveredMesh(e.object.name);
      document.body.style.cursor = "pointer";
    }
  };

  const handlePointerOut = () => {
    setHoveredMesh(null);
    document.body.style.cursor = "default";
  };

  // Resaltar malla interactiva
  scene.traverse((object) => {
    if (object.isMesh && object.name === SOUND_MESH_NAME) {
      if (object.material) {
        object.material = object.material.clone();
        object.material.emissive = new THREEjs.Color(
          hoveredMesh === SOUND_MESH_NAME ? "#ffaa00" : audioPlaying ? "#00ff88" : "#000"
        );
        object.material.emissiveIntensity = hoveredMesh === SOUND_MESH_NAME ? 0.5 : audioPlaying ? 0.3 : 0;
      }
    }
  });

  return (
    <primitive
      object={scene}
      scale={[1, 1, 1]}
      position={[0, -1, 0]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    />
  );
}

// ── Reproductor de audio ───────────────────────────────────────
function AudioPlayer({ playing }) {
  const audioRef = useRef(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(AUDIO_PATH);
      audioRef.current.loop = true;
    }

    if (playing) {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
    }

    return () => {
      audioRef.current?.pause();
    };
  }, [playing]);

  return null;
}

// ── ESCENA PRINCIPAL ───────────────────────────────────────────
function Lab6() {
  const [audioPlaying, setAudioPlaying] = useState(false);

  return (
    <div style={{ width: "100%", height: "100%", background: "#0a0a0a" }}>
      {/* Audio (fuera del Canvas) */}
      <AudioPlayer playing={audioPlaying} />

      {/* HUD */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          display: "flex",
          gap: 12,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.75)",
            color: "#ccc",
            padding: "8px 20px",
            borderRadius: 8,
            fontFamily: "monospace",
            fontSize: 13,
            border: "1px solid #333",
          }}
        >
          📺 TV con video · 🔊 Haz clic en el objeto para audio
        </div>
        <div
          style={{
            background: "rgba(0,0,0,0.75)",
            color: audioPlaying ? "#00ff88" : "#666",
            padding: "8px 20px",
            borderRadius: 8,
            fontFamily: "monospace",
            fontSize: 13,
            border: `1px solid ${audioPlaying ? "#00ff88" : "#333"}`,
            transition: "all 0.3s",
          }}
        >
          {audioPlaying ? "🔊 Audio ON" : "🔇 Audio OFF"}
        </div>
      </div>

      {/* Panel de instrucciones */}
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: 16,
          zIndex: 10,
          background: "rgba(0,0,0,0.7)",
          color: "#aaa",
          padding: "10px 16px",
          borderRadius: 8,
          fontFamily: "monospace",
          fontSize: 11,
          lineHeight: 1.8,
          border: "1px solid #222",
        }}
      >
        <div style={{ color: "#ffaa44", marginBottom: 4 }}>Configuración requerida:</div>
        <div>/models/scene.glb</div>
        <div>/videos/video.mp4</div>
        <div>/sounds/ambiente.mp3</div>
      </div>

      <Canvas
        camera={{ position: [4, 3, 6], fov: 55 }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 8, 4]} intensity={1} castShadow />
        <pointLight position={[-3, 3, -3]} intensity={0.4} color="#ffeecc" />

        <Suspense fallback={null}>
          <LivingRoomModel
            audioPlaying={audioPlaying}
            setAudioPlaying={setAudioPlaying}
          />
        </Suspense>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}

export default Lab6;
