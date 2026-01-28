import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Sphere, Float, Environment } from '@react-three/drei';
import * as THREE from 'three';

const AnimatedSphere = ({ position, scale, color, speed, distort }: { position: [number, number, number], scale: number, color: string, speed: number, distort: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle rotation
      meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.1;
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.15;
    }
  });

  return (
    <Float speed={speed} rotationIntensity={0.5} floatIntensity={1}>
      <Sphere args={[1, 32, 32]} position={position} scale={scale} ref={meshRef}>
        <MeshDistortMaterial
          color={color}
          attach="material"
          distort={distort}
          speed={2}
          roughness={0.2}
          metalness={0.1}
        />
      </Sphere>
    </Float>
  );
};

const ThreeBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 opacity-60 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.8} />
          <pointLight position={[10, 10, 10]} intensity={1.5} color="#fff" />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4f46e5" />

          {/* Main organic shape representing 'Willingness' */}
          <AnimatedSphere
            position={[1.5, 0, 0]}
            scale={1.8}
            color="#e0e7ff"
            speed={2}
            distort={0.4}
          />

          {/* Smaller shape representing 'Anxiety/Hesitation' shrinking away or floating nearby */}
          <AnimatedSphere
            position={[-2, 1, -2]}
            scale={1.2}
            color="#d1d5db"
            speed={3}
            distort={0.3}
          />

          {/* Floating particles or smaller ideas */}
          <AnimatedSphere
            position={[-1, -2, -1]}
            scale={0.5}
            color="#d4a373"
            speed={4}
            distort={0.6}
          />

          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default ThreeBackground;