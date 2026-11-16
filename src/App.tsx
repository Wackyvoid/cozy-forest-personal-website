import type { Group } from "three";
import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from 'three';
type CameraMode = "first" | "third";

const trees: [number, number, number][] = [
  [-4, 0, -3], [3, 0, -4],
  [-6, 0, 2], [6, 0, 1],
  [-3, 0, -7], [4, 0, -8],
  [-8, 0, -6], [8, 0, -5],
  [-7, 0, 7], [7, 0, 6],
  [0, 0, -10], [-5, 0, -11],
  [-10, 0, -13], [10, 0, -12],
  [-4, 0, -16], [5, 0, -17],
];

function Tree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1.6, 7]} />
        <meshStandardMaterial color="#795438" />
      </mesh>

      <mesh position={[0, 2, 0]} castShadow>
        <coneGeometry args={[1.1, 2.5, 7]} />
        <meshStandardMaterial color="#397c48" />
      </mesh>

      <mesh position={[0, 2.7, 0]} castShadow>
        <coneGeometry args={[0.75, 1.8, 7]} />
        <meshStandardMaterial color="#518d50" />
      </mesh>
    </group>
  );
}

function PlayerController({
  mode,
}: {
  mode: CameraMode;
}) {
  const { camera } = useThree();

  const player = useRef({ x: 0, z: 8 });
  const yaw = useRef(0);
  const pitch = useRef(0);

  const keys = useRef<Record<string, boolean>>({});
  const avatar = useRef<Group>(null);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };

    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const mouse = (e: MouseEvent) => {
      if (document.pointerLockElement !== document.body) return;

      yaw.current -= e.movementX * 0.002;
      pitch.current -= e.movementY * 0.002;

      pitch.current = Math.max(
        -1.2,
        Math.min(1.2, pitch.current)
      );
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("mousemove", mouse);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("mousemove", mouse);
    };
  }, []);

  useFrame((_, delta) => {
    const p = player.current;
    const speed = 3.0;

    let forward = 0;
    let sideways = 0;

    if (keys.current["KeyW"] || keys.current["ArrowUp"]) forward += 1;
    if (keys.current["KeyS"] || keys.current["ArrowDown"]) forward -= 1;
    if (keys.current["KeyD"] || keys.current["ArrowRight"]) sideways += 1;
    if (keys.current["KeyA"] || keys.current["ArrowLeft"]) sideways -= 1;

    const length = Math.hypot(forward, sideways);

    if (length > 0) {
      forward /= length;
      sideways /= length;

      // Get the direction the camera is facing
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);

      // Keep movement on the ground
      direction.y = 0;
      direction.normalize();

      // Calculate the direction to the right of the camera
      const right = new THREE.Vector3(
        -direction.z,
        0,
        direction.x
      );

      // Calculate movement
      const dx =
        (direction.x * forward + right.x * sideways) *
        speed * delta;

      const dz =
        (direction.z * forward + right.z * sideways) *
        speed * delta;

      const nextX = p.x + dx;
      const nextZ = p.z + dz;

      // Basic tree collision
      const blocked = trees.some(([tx, , tz]) =>
        Math.hypot(nextX - tx, nextZ - tz) < 0.75
      );

      if (!blocked) {
        p.x = nextX;
        p.z = nextZ;
      }
    }
    if (avatar.current) {
      avatar.current.position.set(p.x, 0, p.z);
      avatar.current.rotation.y = yaw.current;
    }
    if (mode === "first") {
      camera.position.set(p.x, 1.65, p.z);
      camera.rotation.order = "YXZ";
      camera.rotation.set(
        pitch.current,
        yaw.current,
        0,
        "YXZ"
      );
    } else {
      camera.position.set(
        p.x + Math.sin(yaw.current) * 5,
        3.3,
        p.z + Math.cos(yaw.current) * 5
      );

      camera.lookAt(p.x, 1.3, p.z);
    }
  });

  return (
    <>
      {mode === "third" && (
        <group ref={avatar}>
          <mesh position={[0, 1, 0]} castShadow>
            <capsuleGeometry args={[0.35, 0.7, 4, 8]} />
            <meshStandardMaterial color="#d19b65" />
          </mesh>

          <mesh position={[0, 1.85, 0]} castShadow>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial color="#e8bd91" />
          </mesh>
        </group>
      )}
    </>
  );
}

function Forest({ mode }: { mode: CameraMode }) {
  return (
    <>
      <color attach="background" args={["#b9d8c2"]} />
      <fog attach="fog" args={["#b9d8c2", 15, 55]} />

      <ambientLight intensity={1.3} />

      <directionalLight
        position={[5, 12, 5]}
        intensity={2}
        castShadow
      />

      {/* Forest floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#83a96b" />
      </mesh>

      {/* Walking path */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
      >
        <planeGeometry args={[3, 35]} />
        <meshStandardMaterial color="#b99b73" />
      </mesh>

      {/* Trees */}
      {trees.map((position, i) => (
        <Tree
          key={i}
          position={position}
          scale={0.8 + (i % 3) * 0.2}
        />
      ))}

      <PlayerController mode={mode} />
    </>
  );
}

export default function App() {
  const [mode, setMode] = useState<CameraMode>("first");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "KeyV" && started) {
        setMode((current) =>
          current === "first" ? "third" : "first"
        );
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [started]);

  const enterForest = () => {
    setStarted(true);
    document.body.requestPointerLock();
  };

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas
        shadows
        camera={{ position: [0, 1.65, 8], fov: 70 }}
      >
        <Forest mode={mode} />
      </Canvas>

      {!started && (
        <div style={overlay}>
          <h1 style={{ fontSize: "48px", color: "white" }}>
            The Forest
          </h1>

          <p style={{ color: "white", margin: "15px" }}>
            Take a breath. Explore. Get lost.
          </p>

          <button style={buttonStyle} onClick={enterForest}>
            ENTER FOREST
          </button>

          <p style={{ color: "white", marginTop: "20px" }}>
            WASD to move · Mouse to look · V to change camera
          </p>
        </div>
      )}

      {started && (
        <div style={hud}>
          <button
            style={buttonStyle}
            onClick={() =>
              setMode((current) =>
                current === "first" ? "third" : "first"
              )
            }
          >
            {mode === "first" ? "Third Person" : "First Person"}
          </button>

          <p style={{ color: "white", marginTop: "10px" }}>
            WASD to move · Mouse to look · V to switch
          </p>
        </div>
      )}
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background: "rgba(20, 40, 25, 0.45)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
};

const hud: React.CSSProperties = {
  position: "absolute",
  bottom: 25,
  left: 25,
};

const buttonStyle: React.CSSProperties = {
  background: "#416b46",
  color: "white",
  border: "none",
  padding: "14px 25px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "15px",
};
