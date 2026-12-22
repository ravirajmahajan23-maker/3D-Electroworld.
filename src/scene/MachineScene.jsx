import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function Motor({ motion = true }) {
  const group = useRef(null);
  const fan = useRef(null);
  useFrame((state, delta) => {
    if (motion && group.current) group.current.rotation.y += delta * 0.16;
    if (motion && fan.current) fan.current.rotation.x += delta * 2.2;
    if (group.current) group.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.035;
  });

  const ribs = useMemo(() => Array.from({ length: 15 }, (_, index) => -0.86 + index * 0.123), []);
  return (
    <group ref={group} rotation={[0.13, -0.35, -0.05]}>
      {/* Main stator housing: a visual homepage model, not a dimensionally accurate CAD model. */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.91, 0.91, 2.22, 72, 1, false]} />
        <meshStandardMaterial color="#263b50" metalness={0.82} roughness={0.29} />
      </mesh>
      {ribs.map((x, index) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.935, 0.935, 0.047, 64, 1, true]} />
          <meshStandardMaterial color={index % 3 === 0 ? '#3e6077' : '#304b62'} metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[1.14, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.79, 0.79, 0.19, 64]} />
        <meshStandardMaterial color="#16283a" metalness={0.88} roughness={0.25} />
      </mesh>
      <mesh position={[-1.14, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.79, 0.79, 0.19, 64]} />
        <meshStandardMaterial color="#16283a" metalness={0.88} roughness={0.25} />
      </mesh>
      <mesh position={[1.48, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.72, 40]} />
        <meshStandardMaterial color="#b3c7d4" metalness={0.95} roughness={0.19} />
      </mesh>
      <mesh position={[-1.42, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.105, 0.105, 0.34, 32]} />
        <meshStandardMaterial color="#8fa4b6" metalness={0.9} roughness={0.22} />
      </mesh>
      {/* Rear ventilation guard */}
      <group ref={fan} position={[-1.29, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.57, 0.57, 0.12, 48, 1, true]} />
          <meshStandardMaterial color="#101f2e" metalness={0.78} roughness={0.38} wireframe />
        </mesh>
        {Array.from({ length: 8 }, (_, index) => (
          <mesh key={index} rotation={[0, (index * Math.PI) / 4, 0]}>
            <boxGeometry args={[0.75, 0.035, 0.025]} />
            <meshStandardMaterial color="#6b8da5" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}
      </group>
      {/* Terminal box */}
      <mesh position={[-0.12, 1.02, 0]} castShadow>
        <boxGeometry args={[0.78, 0.38, 0.64]} />
        <meshStandardMaterial color="#172d40" metalness={0.64} roughness={0.31} />
      </mesh>
      <mesh position={[-0.12, 1.225, 0]} castShadow>
        <boxGeometry args={[0.69, 0.055, 0.56]} />
        <meshStandardMaterial color="#27b9e8" metalness={0.58} roughness={0.25} emissive="#063849" emissiveIntensity={0.45} />
      </mesh>
      {/* Mounting feet */}
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, -0.92, 0]} castShadow>
          <boxGeometry args={[0.58, 0.16, 0.82]} />
          <meshStandardMaterial color="#243a4d" metalness={0.75} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[0, -1.01, 0]}>
        <boxGeometry args={[2.05, 0.1, 0.92]} />
        <meshStandardMaterial color="#142638" metalness={0.7} roughness={0.36} />
      </mesh>
    </group>
  );
}

function Transformer() {
  return (
    <group rotation={[0.12, -0.38, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.85, 1.65, 0.52]} />
        <meshStandardMaterial color="#324c62" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.82, 1.95, 0.67]} />
        <meshStandardMaterial color="#101d2a" metalness={0.92} roughness={0.2} />
      </mesh>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 0, 0.03]}>
          <mesh>
            <cylinderGeometry args={[0.27, 0.27, 1.23, 48, 1, true]} />
            <meshStandardMaterial color={x < 0 ? '#c47a36' : '#d7a94e'} metalness={0.82} roughness={0.24} side={THREE.DoubleSide} />
          </mesh>
          {Array.from({ length: 9 }, (_, index) => (
            <mesh key={index} position={[0, -0.53 + index * 0.13, 0]}>
              <torusGeometry args={[0.28, 0.025, 8, 48]} />
              <meshStandardMaterial color="#e0b86c" metalness={0.78} roughness={0.26} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function DcMachine() {
  const rotor = useRef(null);
  useFrame((_, delta) => {
    if (rotor.current) rotor.current.rotation.x += delta * 0.55;
  });
  return (
    <group rotation={[0.15, -0.4, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.86, 0.86, 2.05, 64]} />
        <meshStandardMaterial color="#293f53" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[1.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.7, 0.7, 0.2, 64]} />
        <meshStandardMaterial color="#122436" metalness={0.9} roughness={0.2} />
      </mesh>
      <group ref={rotor}>
        <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.36, 0.36, 1.8, 48]} />
          <meshStandardMaterial color="#a8b6c3" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0.93, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.29, 0.29, 0.24, 48]} />
          <meshStandardMaterial color="#c17d3e" metalness={0.84} roughness={0.24} />
        </mesh>
      </group>
      <mesh position={[1.44, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.14, 0.14, 0.7, 32]} />
        <meshStandardMaterial color="#c5d2dc" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0, 1.03, 0]}>
        <boxGeometry args={[0.75, 0.38, 0.6]} />
        <meshStandardMaterial color="#152b3e" metalness={0.65} roughness={0.3} />
      </mesh>
    </group>
  );
}

const MODEL_COMPONENTS = {
  motor: Motor,
  transformer: Transformer,
  dc: DcMachine,
};

export default function MachineScene({ selectedModel, autoRotate = true }) {
  const Model = MODEL_COMPONENTS[selectedModel] ?? Motor;
  return (
    <div className="machine-canvas-wrap" aria-label="Interactive 3D electrical machine showcase">
      <Canvas
        dpr={[1, 1.7]}
        camera={{ position: [3.4, 2.1, 4.7], fov: 38 }}
        shadows
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        fallback={<div className="canvas-fallback">3D preview is not available in this browser.</div>}
      >
        <color attach="background" args={['#081421']} />
        <fog attach="fog" args={['#081421', 7, 14]} />
        <ambientLight intensity={1.15} />
        <directionalLight position={[4, 6, 5]} intensity={3.1} castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[-4, 1, -2]} color="#1fbbea" intensity={18} distance={8} />
        <pointLight position={[1, -2, 4]} color="#e58a38" intensity={7} distance={7} />
        <Suspense fallback={null}>
          <Float speed={1.1} rotationIntensity={0.05} floatIntensity={0.18}>
            <Model motion={autoRotate} />
          </Float>
          <Sparkles count={34} scale={[5.8, 3.7, 4.8]} size={1.8} speed={0.22} opacity={0.35} color="#6bdcff" />
          <ContactShadows position={[0, -1.35, 0]} opacity={0.38} scale={7} blur={2.6} far={3.5} />
        </Suspense>
        <OrbitControls enablePan={false} minDistance={3.1} maxDistance={7.2} minPolarAngle={0.5} maxPolarAngle={2.35} />
      </Canvas>
      <div className="scene-hint"><span className="hint-dot" /> Drag to rotate <span className="hint-separator">·</span> Scroll to zoom</div>
    </div>
  );
}
