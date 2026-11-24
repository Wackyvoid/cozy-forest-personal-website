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

const forestTrees: TreePlacement[] = [
  // Pine woodland at the beginning of the journey, guiding the player toward the bridge.
  { path: "/models/PineTrees/PineTree.glb", position: [-2, 0, 13], scale: 0.70, rotation: 0.3 },
  { path: "/models/PineTrees/PineTree.glb", position: [-3.5, 0, 10], scale: 0.70, rotation: 0.3 },
  { path: "/models/PineTrees/PineTree2.glb", position: [4, 0, 12], scale: 0.70, rotation: 1.0 },
  { path: "/models/PineTrees/PineTree2.glb", position: [3, 0, 8], scale: 0.70, rotation: 1.0 },
  { path: "/models/PineTrees/PineTree4.glb", position: [0, 0, 6], scale: 0.70, rotation: 1.0 },
  { path: "/models/PineTrees/PineTree3.glb", position: [-6, 0, 8], scale: 0.70, rotation: 0.8 },
  { path: "/models/PineTrees/PineTree4.glb", position: [7.2, 0, 7], scale: 0.70, rotation: -0.4 },
  { path: "/models/PineTrees/PineTree2.glb", position: [-7.4, 0, 2], scale: 0.70, rotation: 0.2 },
  { path: "/models/OakTrees/OakTree3.glb", position: [-4, 0, 1], scale: 0.60, rotation: 1.5 },
  { path: "/models/PineTrees/PineTree3.glb", position: [6.8, 0, 1], scale: 0.70, rotation: 1.4 },
  { path: "/models/PineTrees/PineTree3.glb", position: [2, 0, -1], scale: 0.70, rotation: 1.4 },
  { path: "/models/PineTrees/PineTree.glb", position: [-11, 0, 12], scale: 0.70, rotation: 0.7 },
  { path: "/models/PineTrees/PineTree4.glb", position: [11, 0, 11], scale: 0.70, rotation: 1.1 },
  { path: "/models/PineTrees/PineTree2.glb", position: [-11, 0, 4], scale: 0.70, rotation: 0.1 },
  { path: "/models/PineTrees/PineTree3.glb", position: [11, 0, 3], scale: 0.70, rotation: 0.6 },

  // RIGHT / NON-LAKE SIDE OF THE PATH:
  // New oak woodland fills the gap beside the pines near the river's starting end.
  // This is on the player's right while approaching the bridge; the path and river remain clear.
  { path: "/models/OakTrees/OakTree1.glb", position: [15.0, 0, 10.0], scale: 0.62, rotation: 0.35 },
  { path: "/models/OakTrees/OakTree3.glb", position: [18.2, 0, 7.0], scale: 0.68, rotation: 1.25 },
  { path: "/models/OakTrees/OakTree2.glb", position: [14.8, 0, 4.0], scale: 0.58, rotation: -0.65 },
  { path: "/models/OakTrees/OakTree4.glb", position: [18.0, 0, 1.0], scale: 0.66, rotation: 2.0 },
  { path: "/models/OakTrees/OakTree1.glb", position: [4.5, 0, -1.0], scale: 0.60, rotation: -1.0 },
  { path: "/models/OakTrees/OakTree3.glb", position: [6.6, 0, -2], scale: 0.68, rotation: 1.25 },
  { path: "/models/OakTrees/OakTree3.glb", position: [10, 0, -6.5], scale: 0.68, rotation: 1.25 },
  { path: "/models/OakTrees/OakTree2.glb", position: [11, 0, -2.0], scale: 0.58, rotation: -0.65 },
  { path: "/models/OakTrees/OakTree3.glb", position: [17.2, 0, -5.0], scale: 0.64, rotation: 0.8 },
  { path: "/models/OakTrees/OakTree2.glb", position: [13.8, 0, -8.0], scale: 0.58, rotation: 1.65 },

  // Willows are kept beside the lake.
  { path: "/models/WillowTrees/NightWillow.glb", position: [-11, 0, -5], scale: 0.60, rotation: 0.4 },
  { path: "/models/WillowTrees/NightWillow2.glb", position: [-13, 0, -12], scale: 0.60, rotation: 1.2 },
  { path: "/models/WillowTrees/NightWillow3.glb", position: [-9, 0, -16], scale: 0.60, rotation: -0.5 },
  { path: "/models/WillowTrees/NightWillow2.glb", position: [0, 0, -10], scale: 0.60, rotation: 0.4 },
  { path: "/models/WillowTrees/NightWillow.glb", position: [-17, 0, -10], scale: 0.60, rotation: 0.9 },

  { path: "/models/OakTrees/OakTree1.glb", position: [-17, 0, -4], scale: 0.60, rotation: 0.8 },
  { path: "/models/OakTrees/OakTree2.glb", position: [-3, 0, -15], scale: 0.60, rotation: 0.2 },

  // Existing oaks farther along the approach after the bridge.
  { path: "/models/OakTrees/OakTree1.glb", position: [3.5, 0, -9.5], scale: 0.58, rotation: 0.35 },
  { path: "/models/OakTrees/OakTree3.glb", position: [1.8, 0, -12.8], scale: 0.64, rotation: 1.15 },
  { path: "/models/OakTrees/OakTree2.glb", position: [6.0, 0, -13.5], scale: 0.56, rotation: -0.6 },
  { path: "/models/OakTrees/OakTree4.glb", position: [2.8, 0, -16.2], scale: 0.66, rotation: 2.1 },
  { path: "/models/OakTrees/OakTree1.glb", position: [7.0, 0, -17.8], scale: 0.60, rotation: -1.0 },
  { path: "/models/OakTrees/OakTree3.glb", position: [4.2, 0, -20.5], scale: 0.55, rotation: 0.9 },
  { path: "/models/OakTrees/OakTree2.glb", position: [9.0, 0, -20.0], scale: 0.58, rotation: 1.7 },

  // Oaks frame the cabin property; pines continue beyond them along the outer edge.
  { path: "/models/OakTrees/OakTree3.glb", position: [3, 0, -17], scale: 0.60, rotation: 0.5 },
  { path: "/models/OakTrees/OakTree4.glb", position: [26, 0, -12], scale: 0.60, rotation: 1.3 },
  { path: "/models/OakTrees/OakTree1.glb", position: [27, 0, -21], scale: 0.60, rotation: -0.4 },
  { path: "/models/OakTrees/OakTree2.glb", position: [-2, 0, -26], scale: 0.60, rotation: 0.5 },
  { path: "/models/PineTrees/PineTree4.glb", position: [30, 0, -10], scale: 0.70, rotation: 0.5 },
  { path: "/models/PineTrees/PineTree2.glb", position: [30, 0, -26], scale: 0.70, rotation: 1.1 },
  { path: "/models/PineTrees/PineTree3.glb", position: [-23, 0, -20], scale: 0.70, rotation: 0.3 },
  { path: "/models/PineTrees/PineTree.glb", position: [-23, 0, -7], scale: 0.70, rotation: 0.7 },

  // Dead trees are only distant silhouettes on the far, outer forest boundary.
  { path: "/models/PineTrees/DeadPine1.glb", position: [-25, 0, -29], scale: 0.70, rotation: 1.1 },
  { path: "/models/PineTrees/DeadPine2.glb", position: [27, 0, -31], scale: 0.70, rotation: 0.2 },
  { path: "/models/OakTrees/DeadOak.glb", position: [-26, 0, -13], scale: 0.60, rotation: -0.4 },
];

const treeCollisionPositions = forestTrees.map((tree) => tree.position);

const pathPoints: [number, number, number][] = [
  [0, 0.025, 15], [1.4, 0.025, 12], [-1.8, 0.025, 9],
  [-4.1, 0.025, 6], [-4.4, 0.025, 3.5], [-2.2, 0.025, 1.2],
  [-0.8, 0.025, -0.4], [1.8, 0.025, -3.2], [4.8, 0.025, -5.8],
  [6.2, 0.025, -8.5], [8.8, 0.025, -10.8],
  [10.8, 0.025, -12.0], [13.0, 0.025, -13.5], [15, 0.025, -14.6],
];

const riverPoints: [number, number, number][] = [
  [9, 0.045, 11], [6.2, 0.045, 7.5], [3.5, 0.045, 4.2],
  [0.2, 0.045, 1.0], [-2.7, 0.045, -2.2], [-5.2, 0.045, -5.5],
  [-6.3, 0.045, -7.2],
];

function makeRibbon(points: [number, number, number][], width: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const divisions = 100;
  const vertices: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= divisions; i++) {
    const t = i / divisions;
    const point = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize().multiplyScalar(width / 2);
    vertices.push(point.x - side.x, point.y, point.z - side.z);
    vertices.push(point.x + side.x, point.y, point.z + side.z);

    if (i < divisions) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Ribbon({ points, width, color, roughness = 1 }: {
  points: [number, number, number][];
  width: number;
  color: string;
  roughness?: number;
}) {
  const geometry = useMemo(() => makeRibbon(points, width), [points, width]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color={color} roughness={roughness} side={THREE.DoubleSide} />
    </mesh>
  );
}

function TreeModel({ tree }: { tree: TreePlacement }) {
  const { scene } = useGLTF(tree.path);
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
    <group position={tree.position} rotation={[0, tree.rotation ?? 0, 0]} scale={tree.scale}>
      <primitive object={clonedScene} />
    </group>
  );
}

function Moon() {
  return (
    <group position={[20, 17, -27]}>
      <mesh>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#dce7ff" transparent opacity={0.12} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial color="#e4e9f5" />
      </mesh>
      <pointLight color="#c4d4ff" intensity={30} distance={95} />
    </group>
  );
}

function Clouds() {
  const cloudPositions: [number, number, number][] = [
    [-10, 13, -18], [8, 15, -25], [17, 12, -8], [-20, 14, -30],
  ];

  return (
    <>
      {cloudPositions.map((position, index) => (
        <group key={index} position={position}>
          <mesh>
            <sphereGeometry args={[2, 16, 16]} />
            <meshStandardMaterial color="#53617d" transparent opacity={0.42} roughness={1} />
          </mesh>
          <mesh position={[1.5, 0.3, 0]}>
            <sphereGeometry args={[1.5, 16, 16]} />
            <meshStandardMaterial color="#53617d" transparent opacity={0.42} roughness={1} />
          </mesh>
          <mesh position={[-1.4, 0.2, 0]}>
            <sphereGeometry args={[1.4, 16, 16]} />
            <meshStandardMaterial color="#53617d" transparent opacity={0.42} roughness={1} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Lake() {
  return (
    <group position={[-8.2, 0.025, -10.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <circleGeometry args={[5.1, 64]} />
        <meshBasicMaterial color="#31566b" side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Waterfall() {
  return (
    <group position={[-6.3, 0, -7.4]}>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[2.8, 0.22, 0.9]} />
        <meshStandardMaterial color="#555d68" roughness={1} />
      </mesh>
      <mesh position={[0, -0.08, -0.34]}>
        <boxGeometry args={[1.75, 0.26, 0.08]} />
        <meshStandardMaterial color="#8eb8c7" transparent opacity={0.72} roughness={0.2} />
      </mesh>
      <pointLight position={[0, 0.35, -0.5]} color="#91cce8" intensity={0.7} distance={4} />
    </group>
  );
}

function Bridge() {
  return (
    <group position={[-0.9, 0.18, 0.0]} rotation={[0, -0.72, 0]}>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, 0.05 + Math.sin((i / 6) * Math.PI) * 0.12, (i - 3) * 0.38]} castShadow receiveShadow>
          <boxGeometry args={[2.25, 0.16, 0.34]} />
          <meshStandardMaterial color={i % 2 ? "#72543f" : "#806047"} roughness={0.9} />
        </mesh>
      ))}
      {[-0.95, 0.95].map((x) => (
        <group key={x}>
          {[-1.1, 1.1].map((z) => (
            <mesh key={z} position={[x, 0.43, z]} castShadow>
              <boxGeometry args={[0.13, 0.75, 0.13]} />
              <meshStandardMaterial color="#493b36" roughness={1} />
            </mesh>
          ))}
          <mesh position={[x, 0.68, 0]} castShadow>
            <boxGeometry args={[0.13, 0.13, 2.45]} />
            <meshStandardMaterial color="#61483b" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Cabin() {
  return (
    <group position={[17, 0, -22]} rotation={[0, -0.55, 0]}>
      <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 2.9, 4.4]} />
        <meshStandardMaterial color="#654b3e" roughness={1} />
      </mesh>
      <mesh position={[0, 3.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.9, 2.1, 4]} />
        <meshStandardMaterial color="#303944" roughness={1} />
      </mesh>
      <mesh position={[0, 1.05, 2.215]} castShadow>
        <boxGeometry args={[1.05, 2.1, 0.12]} />
        <meshStandardMaterial color="#382b29" roughness={0.9} />
      </mesh>
      <mesh position={[0.36, 1.05, 2.29]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color="#d8b66e" metalness={0.6} roughness={0.3} />
      </mesh>
      {[-1.65, 1.65].map((x) => (
        <group key={x} position={[x, 1.75, 2.24]}>
          <mesh>
            <boxGeometry args={[0.9, 0.85, 0.08]} />
            <meshBasicMaterial color="#f6c878" />
          </mesh>
          <pointLight position={[0, 0, 0.5]} color="#ffc978" intensity={1.2} distance={5} />
          <mesh>
            <boxGeometry args={[0.08, 1, 0.1]} />
            <meshStandardMaterial color="#49352c" />
          </mesh>
          <mesh>
            <boxGeometry args={[1, 0.08, 0.1]} />
            <meshStandardMaterial color="#49352c" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.12, 2.8]} receiveShadow>
        <boxGeometry args={[1.8, 0.24, 1.15]} />
        <meshStandardMaterial color="#5c5148" roughness={1} />
      </mesh>
      <pointLight position={[0, 2.2, 3.1]} color="#ffc878" intensity={1.5} distance={8} />
    </group>
  );
}

function Garden() {
  const flowers: [number, number, number][] = [
    [-5.8, 0.18, 5], [5.8, 0.18, 4.5], [-5.6, 0.18, 1],
    [5.6, 0.18, 0.5], [-5.0, 0.18, -4], [5.0, 0.18, -4],
    [-2.0, 0.18, -6], [2.0, 0.18, -6],
  ];

  return (
    <group position={[17, 0, -22]} rotation={[0, -0.55, 0]}>
      {flowers.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 0.18, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color={i % 2 ? "#b99ab8" : "#d8bd91"} emissive="#4b3448" emissiveIntensity={0.15} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 0.25, 6]} />
            <meshStandardMaterial color="#597b61" />
          </mesh>
        </group>
      ))}
      {[[-6.2, 3], [6.2, 3], [-5.6, -3], [5.6, -3]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.28, z]} castShadow>
          <sphereGeometry args={[0.48, 12, 10]} />
          <meshStandardMaterial color="#49634b" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function Fireflies() {
  const group = useRef<THREE.Group>(null);
  const positions = useMemo(() => Array.from({ length: 42 }, (_, i) => ({
    x: Math.sin(i * 12.989) * (5 + (i % 5) * 1.4),
    y: 0.6 + (i % 4) * 0.42,
    z: 7 - (i * 0.83),
    phase: i * 0.7,
  })), []);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.children.forEach((child, i) => {
        const p = positions[i];
        child.position.y = p.y + Math.sin(clock.elapsedTime * 1.4 + p.phase) * 0.22;
        const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        material.opacity = 0.35 + (Math.sin(clock.elapsedTime * 2.2 + p.phase) + 1) * 0.3;
      });
    }
  });

  return (
    <group ref={group}>
      {positions.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#f8df91" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function PlayerController({ mode }: { mode: CameraMode }) {
  const { camera } = useThree();
  const player = useRef({ x: 0, z: 15 });
  const yaw = useRef(0);
  const pitch = useRef(0);
  const keys = useRef<Record<string, boolean>>({});
  const avatar = useRef<THREE.Group>(null);

  // Jump state: height is applied to the camera and third-person avatar.
  const jumpRequested = useRef(false);
  const jumpVelocity = useRef(0);
  const jumpHeight = useRef(0);
  const grounded = useRef(true);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        if (!event.repeat) jumpRequested.current = true;
        return;
      }
      keys.current[event.key.toLowerCase()] = true;
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        return;
      }
      keys.current[event.key.toLowerCase()] = false;
    };
    const onMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== document.body) return;
      yaw.current -= event.movementX * 0.002;
      pitch.current -= event.movementY * 0.002;
      pitch.current = THREE.MathUtils.clamp(pitch.current, -1.2, 1.2);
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
    const safeDelta = Math.min(delta, 0.05);
    const speed = 5 * safeDelta;

    // Start a jump only while on the ground; gravity brings the player back down.
    if (jumpRequested.current && grounded.current) {
      jumpVelocity.current = 6.5;
      grounded.current = false;
    }
    jumpRequested.current = false;

    if (!grounded.current) {
      jumpVelocity.current -= 18 * safeDelta;
      jumpHeight.current += jumpVelocity.current * safeDelta;
      if (jumpHeight.current <= 0) {
        jumpHeight.current = 0;
        jumpVelocity.current = 0;
        grounded.current = true;
      }
    }

    const forward = keys.current.w || keys.current.arrowup ? 1 : 0;
    const backward = keys.current.s || keys.current.arrowdown ? 1 : 0;
    const left = keys.current.a || keys.current.arrowleft ? 1 : 0;
    const right = keys.current.d || keys.current.arrowright ? 1 : 0;
    const forwardAmount = forward - backward;
    const sideAmount = right - left;
    const moveX = -Math.sin(yaw.current) * forwardAmount + Math.cos(yaw.current) * sideAmount;
    const moveZ = -Math.cos(yaw.current) * forwardAmount - Math.sin(yaw.current) * sideAmount;
    const length = Math.hypot(moveX, moveZ);

    if (length > 0) {
      const nextX = player.current.x + (moveX / length) * speed;
      const nextZ = player.current.z + (moveZ / length) * speed;
      const blockedByTree = treeCollisionPositions.some(([x, , z]) =>
        Math.hypot(nextX - x, nextZ - z) < 1.35
      );
      const nearCabin = nextX > 14.0 && nextX < 20.0 && nextZ > -24.5 && nextZ < -19.0;

      if (!blockedByTree && !nearCabin) {
        player.current.x = nextX;
        player.current.z = nextZ;
      }
    }

    if (mode === "first") {
      camera.position.set(player.current.x, 1.65 + jumpHeight.current, player.current.z);
      camera.rotation.order = "YXZ";
      camera.rotation.y = yaw.current;
      camera.rotation.x = pitch.current;
    } else {
      const cameraX = player.current.x + Math.sin(yaw.current) * 5;
      const cameraZ = player.current.z + Math.cos(yaw.current) * 5;
      camera.position.lerp(
        new THREE.Vector3(cameraX, 3.2 + jumpHeight.current, cameraZ),
        0.12
      );
      camera.lookAt(player.current.x, 1.3 + jumpHeight.current, player.current.z);
    }

    if (avatar.current) {
      avatar.current.position.set(player.current.x, jumpHeight.current, player.current.z);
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
      <fog attach="fog" args={["#101b35", 24, 78]} />

      <ambientLight intensity={0.32} color="#8999c4" />

      <hemisphereLight
        args={["#9aaddb", "#243326", 0.4]}
      />

      <directionalLight
        position={[16, 22, -20]}
        intensity={0.9}
        color="#c0d2ff"
        castShadow
      />

      <directionalLight
        position={[-12, 10, -12]}
        intensity={0.18}
        color="#829dc9"
      />

      <pointLight
        position={[-9, 7, -10]}
        color="#b4ceff"
        intensity={8}
        distance={22}
        decay={1.6}
      />

      <Moon />
      <Clouds />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -2]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#243c32" roughness={1} />
      </mesh>

      <Ribbon points={pathPoints} width={2.8} color="#302b35" />
      <Ribbon points={riverPoints} width={1.55} color="#31566b" roughness={0.22} />
      <Lake />
      <Waterfall />
      <Bridge />
      <Garden />
      <Cabin />

      {forestTrees.map((tree, index) => <TreeModel key={index} tree={tree} />)}
      <Fireflies />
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
        setMode((current) => current === "first" ? "third" : "first");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [started]);

  const enterForest = () => {
    setStarted(true);
    document.body.requestPointerLock?.();
  };

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas shadows camera={{ position: [0, 1.65, 15], fov: 70 }}>
        <Suspense fallback={null}>
          <Forest mode={mode} />
        </Suspense>
      </Canvas>

      {!started && (
        <div style={overlay}>
          <h1 style={{ fontSize: "64px", margin: 0 }}>The Forest</h1>
          <p style={{ fontSize: "18px", letterSpacing: "2px" }}>Take a breath. Explore. Get lost.</p>
          <button onClick={enterForest} style={buttonStyle}>ENTER FOREST</button>
        </div>
      )}

      {started && (
        <div style={hud}>
          <button
            style={buttonStyle}
            onClick={() => setMode((current) => current === "first" ? "third" : "first")}
          >
            {mode === "first" ? "Third Person" : "First Person"}
          </button>
          <p>WASD to move · Space to jump · Mouse to look · V to change view · Esc to release mouse</p>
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
