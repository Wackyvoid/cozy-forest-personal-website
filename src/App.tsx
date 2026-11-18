
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

type CameraMode = "first" | "third";

type TreePlacement = {
  path: string;
  position: [number, number, number];
  scale: number;
  rotation?: number;
};

// Tree collision positions
const treePositions: [number, number, number][] = [
  [-4, 0, -3],
  [3, 0, -4],
  [-6, 0, 2],
  [6, 0, 1],
  [-3, 0, -7],
  [4, 0, -8],
  [-8, 0, -6],
  [8, 0, -5],
  [-7, 0, 7],
  [7, 0, 6],
  [0, 0, -10],
  [-5, 0, -11],
  [-10, 0, -13],
  [10, 0, -12],
  [-4, 0, -16],
  [5, 0, -17],
];

// Actual exported Blender models
const forestTrees: TreePlacement[] = [
  {
    path: "/models/WillowTrees/NightWillow.glb",
    position: [-4, 0, -3],
    scale: 0.60,
  },
  {
    path: "/models/OakTrees/OakTree1.glb",
    position: [3, 0, -4],
    scale: 0.60,
  },
  {
    path: "/models/PineTrees/PineTree.glb",
    position: [-6, 0, 2],
    scale: 0.70,
  },
  {
    path: "/models/WillowTrees/NightWillow2.glb",
    position: [6, 0, 1],
    scale: 0.60,
  },
  {
    path: "/models/OakTrees/OakTree2.glb",
    position: [-3, 0, -7],
    scale: 0.60,
  },
  {
    path: "/models/PineTrees/PineTree2.glb",
    position: [4, 0, -8],
    scale: 0.70,
  },
  {
    path: "/models/PineTrees/PineTree3.glb",
    position: [-8, 0, -6],
    scale: 0.70,
  },
  {
    path: "/models/OakTrees/OakTree3.glb",
    position: [8, 0, -5],
    scale: 0.60,
  },
  {
    path: "/models/WillowTrees/NightWillow3.glb",
    position: [-7, 0, 7],
    scale: 0.60,
  },
  {
    path: "/models/PineTrees/PineTree4.glb",
    position: [7, 0, 6],
    scale: 0.70,
  },
  {
    path: "/models/OakTrees/OakTree4.glb",
    position: [0, 0, -10],
    scale: 0.60,
  },
  {
    path: "/models/PineTrees/DeadPine1.glb",
    position: [-5, 0, -11],
    scale: 0.70,
  },
  {
    path: "/models/OakTrees/DeadOak.glb",
    position: [-10, 0, -13],
    scale: 0.60,
  },
  {
    path: "/models/PineTrees/DeadPine2.glb",
    position: [10, 0, -12],
    scale: 0.70,
  },
  {
    path: "/models/PineTrees/PineTree2.glb",
    position: [-4, 0, -16],
    scale: 0.70,
  },
  {
    path: "/models/OakTrees/OakTree1.glb",
    position: [5, 0, -17],
    scale: 0.60,
  },
];

function TreeModel({ tree }: { tree: TreePlacement }) {
  const { scene } = useGLTF(tree.path);

  // Each tree gets its own copy of the model
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    return clone;
  }, [scene]);

  return (
    <group
      position={tree.position}
      rotation={[0, tree.rotation ?? 0, 0]}
      scale={tree.scale}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

function Moon() {
  return (
    <group position={[-12, 14, -30]}>
      <mesh>
        <sphereGeometry args={[2.4, 32, 32]} />
        <meshBasicMaterial
          color="#dce7ff"
          transparent
          opacity={0.12}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial color="#e4e9f5" />
      </mesh>

      <pointLight
        color="#c4d4ff"
        intensity={25}
        distance={65}
      />
    </group>
  );
}

function Clouds() {
  const cloudPositions: [number, number, number][] = [
    [-10, 12, -18],
    [8, 15, -25],
    [15, 11, -12],
    [-18, 13, -35],
  ];

  return (
    <>
      {cloudPositions.map((position, index) => (
        <group key={index} position={position}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[2, 16, 16]} />
            <meshStandardMaterial
              color="#53617d"
              transparent
              opacity={0.45}
              roughness={1}
            />
          </mesh>

          <mesh position={[1.5, 0.3, 0]}>
            <sphereGeometry args={[1.5, 16, 16]} />
            <meshStandardMaterial
              color="#53617d"
              transparent
              opacity={0.45}
              roughness={1}
            />
          </mesh>

          <mesh position={[-1.4, 0.2, 0]}>
            <sphereGeometry args={[1.4, 16, 16]} />
            <meshStandardMaterial
              color="#53617d"
              transparent
              opacity={0.45}
              roughness={1}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}

function PlayerController({ mode }: { mode: CameraMode }) {
  const { camera } = useThree();

  const player = useRef({ x: 0, z: 8 });
  const yaw = useRef(0);
  const pitch = useRef(0);
  const keys = useRef<Record<string, boolean>>({});
  const avatar = useRef<THREE.Group>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = true;
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = false;
    };

    const onMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== document.body) return;

      yaw.current -= event.movementX * 0.002;
      pitch.current -= event.movementY * 0.002;

      pitch.current = THREE.MathUtils.clamp(
        pitch.current,
        -1.2,
        1.2
      );
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    document.addEventListener("mousemove", onMouseMove);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  useFrame((_, delta) => {
    const speed = 5 * Math.min(delta, 0.05);

    const forward =
      keys.current["w"] || keys.current["arrowup"] ? 1 : 0;
    const backward =
      keys.current["s"] || keys.current["arrowdown"] ? 1 : 0;
    const left =
      keys.current["a"] || keys.current["arrowleft"] ? 1 : 0;
    const right =
      keys.current["d"] || keys.current["arrowright"] ? 1 : 0;

    const forwardAmount = forward - backward;
    const sideAmount = right - left;

    const moveX =
      -Math.sin(yaw.current) * forwardAmount +
      Math.cos(yaw.current) * sideAmount;

    const moveZ =
      -Math.cos(yaw.current) * forwardAmount -
      Math.sin(yaw.current) * sideAmount;

    const length = Math.sqrt(moveX * moveX + moveZ * moveZ);

    if (length > 0) {
      const nextX =
        player.current.x + (moveX / length) * speed;
      const nextZ =
        player.current.z + (moveZ / length) * speed;

      // Simple tree collision
      const blocked = treePositions.some(([x, , z]) => {
        const distance = Math.hypot(nextX - x, nextZ - z);
        return distance < 1.15;
      });

      if (!blocked) {
        player.current.x = nextX;
        player.current.z = nextZ;
      }
    }

    if (mode === "first") {
      camera.position.set(
        player.current.x,
        1.65,
        player.current.z
      );

      camera.rotation.order = "YXZ";
      camera.rotation.y = yaw.current;
      camera.rotation.x = pitch.current;
    } else {
      const cameraX =
        player.current.x + Math.sin(yaw.current) * 5;
      const cameraZ =
        player.current.z + Math.cos(yaw.current) * 5;

      camera.position.lerp(
        new THREE.Vector3(cameraX, 3.2, cameraZ),
        0.12
      );

      camera.lookAt(
        player.current.x,
        1.3,
        player.current.z
      );
    }

    if (avatar.current) {
      avatar.current.position.set(
        player.current.x,
        0,
        player.current.z
      );

      avatar.current.rotation.y = yaw.current;
      avatar.current.visible = mode === "third";
    }
  });

  return (
    <group ref={avatar}>
      <mesh position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.35, 0.8, 4, 8]} />
        <meshStandardMaterial color="#b58b70" />
      </mesh>

      <mesh position={[0, 1.65, 0]}>
        <sphereGeometry args={[0.28, 20, 20]} />
        <meshStandardMaterial color="#e2c1a3" />
      </mesh>
    </group>
  );
}

function Forest({ mode }: { mode: CameraMode }) {
  return (
    <>
      <color attach="background" args={["#101b35"]} />
      <fog attach="fog" args={["#101b35", 18, 65]} />

      <ambientLight intensity={0.35} color="#9aaddd" />

      <directionalLight
        position={[-10, 18, -8]}
        intensity={1.1}
        color="#c4d4ff"
        castShadow
      />

      <Moon />
      <Clouds />

      {/* Forest floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        receiveShadow
      >
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial
          color="#243c32"
          roughness={1}
        />
      </mesh>

      {/* Winding forest path */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, -3]}
      >
        <planeGeometry args={[3, 35]} />
        <meshStandardMaterial
          color="#302b35"
          roughness={1}
        />
      </mesh>

      {/* Real stylized trees */}
      {forestTrees.map((tree, index) => (
        <TreeModel key={index} tree={tree} />
      ))}

      <PlayerController mode={mode} />
    </>
  );
}

export default function App() {
  const [mode, setMode] = useState<CameraMode>("first");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "v" && started) {
        setMode((current) =>
          current === "first" ? "third" : "first"
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [started]);

  const enterForest = () => {
    setStarted(true);
    document.body.requestPointerLock?.();
  };

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas
        shadows
        camera={{
          position: [0, 1.65, 8],
          fov: 70,
        }}
      >
        <Suspense fallback={null}>
          <Forest mode={mode} />
        </Suspense>
      </Canvas>

      {!started && (
        <div style={overlay}>
          <h1 style={{ fontSize: "64px", margin: 0 }}>
            The Forest
          </h1>

          <p style={{ fontSize: "18px", letterSpacing: "2px" }}>
            Take a breath. Explore. Get lost.
          </p>

          <button onClick={enterForest} style={buttonStyle}>
            ENTER FOREST
          </button>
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

          <p>WASD to move · Mouse to look · V to change view</p>
        </div>
      )}
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  background: "rgba(8, 14, 30, 0.45)",
  color: "#e7e9f5",
  fontFamily: "Georgia, serif",
  textAlign: "center",
};

const hud: React.CSSProperties = {
  position: "absolute",
  bottom: "25px",
  left: "25px",
  color: "#e7e9f5",
  fontFamily: "Georgia, serif",
};

const buttonStyle: React.CSSProperties = {
  background: "rgba(40, 55, 65, 0.85)",
  color: "#e7e9f5",
  border: "1px solid rgba(220, 230, 255, 0.5)",
  padding: "12px 22px",
  cursor: "pointer",
  letterSpacing: "2px",
  fontFamily: "Georgia, serif",
  marginTop: "15px",
};
