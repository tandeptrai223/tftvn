import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HeroModelProps } from './types';

export const CaOngModel: React.FC<HeroModelProps> = ({ animState, isFlashing }) => {
  const rootRef = useRef<THREE.Group>(null);
  const finLRef = useRef<THREE.Group>(null);
  const finRRef = useRef<THREE.Group>(null);
  const tailSegRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    const isWalk = animState === 'walk';
    const isAtk = animState === 'attack';
    const isCast = animState === 'cast';
    const isDeath = animState === 'death';

    // Gentle buoyant whale swim
    const swimSpeed = isWalk ? 5.2 : isCast ? 6.5 : 2.3;
    rootRef.current.position.y = isDeath ? 0.35 : 0.72 + Math.sin(t * swimSpeed) * (isCast ? 0.16 : 0.08);
    rootRef.current.rotation.x = isCast
      ? -0.28 + Math.sin(t * 7) * 0.1
      : isAtk
        ? Math.sin(t * 10) * 0.2
        : isDeath
          ? 0.45
          : Math.sin(t * swimSpeed * 0.9) * 0.08;
    rootRef.current.rotation.z = isDeath ? 0.85 : Math.sin(t * 1.8) * 0.05;
    rootRef.current.position.z = isAtk ? Math.sin(t * 10) * 0.18 : 0;

    // Pectoral fins flapping softly
    const finAmp = isCast ? 0.52 : isWalk ? 0.38 : 0.2;
    if (finLRef.current) finLRef.current.rotation.z = 0.25 + Math.sin(t * swimSpeed) * finAmp;
    if (finRRef.current) finRRef.current.rotation.z = -0.25 - Math.sin(t * swimSpeed) * finAmp;

    // Articulated tail fluke wave propulsion
    if (tailSegRef.current) {
      tailSegRef.current.rotation.x = Math.sin(t * swimSpeed - 1.1) * (isCast ? 0.48 : 0.26);
    }

    if (haloRef.current) {
      haloRef.current.rotation.z += delta * (isCast ? 2.4 : 0.65);
    }
  });

  const flashCol = isFlashing ? '#e0faff' : undefined;

  return (
    <group scale={0.9}>
      <group ref={rootRef} position={[0, 0.72, 0]}>
        {/* Main rounded whale torso */}
        <mesh position={[0, 0, 0.08]} scale={[0.92, 0.86, 1.38]} castShadow receiveShadow>
          <sphereGeometry args={[0.42, 22, 16]} />
          <meshStandardMaterial color={flashCol ?? '#1f8a96'} roughness={0.34} metalness={0.22} />
        </mesh>

        {/* Cream fluted belly */}
        <mesh position={[0, -0.15, 0.14]} scale={[0.78, 0.55, 1.2]} castShadow>
          <sphereGeometry args={[0.37, 18, 12]} />
          <meshStandardMaterial color={flashCol ?? '#e8dec5'} roughness={0.55} />
        </mesh>

        {/* Ornate golden forehead Dong Son crest */}
        <mesh position={[0, 0.26, 0.36]} rotation={[0.45, 0, 0]} scale={[1.1, 0.38, 1.1]}>
          <cylinderGeometry args={[0.16, 0.22, 0.12, 12]} />
          <meshStandardMaterial color="#e0aa3e" metalness={0.72} roughness={0.26} />
        </mesh>

        {/* Friendly wise eyes */}
        <mesh position={[-0.31, 0.06, 0.34]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshBasicMaterial color="#111a1d" />
        </mesh>
        <mesh position={[0.31, 0.06, 0.34]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshBasicMaterial color="#111a1d" />
        </mesh>
        <mesh position={[-0.325, 0.075, 0.36]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshBasicMaterial color="#fff9df" />
        </mesh>
        <mesh position={[0.325, 0.075, 0.36]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshBasicMaterial color="#fff9df" />
        </mesh>

        {/* Gold ridge dorsal fin */}
        <mesh position={[0, 0.36, -0.05]} rotation={[-0.55, 0, 0]} scale={[0.35, 1, 1.1]} castShadow>
          <coneGeometry args={[0.16, 0.34, 8]} />
          <meshStandardMaterial color="#dfaa3f" metalness={0.62} roughness={0.3} />
        </mesh>

        {/* Articulated Pectoral Fins with gold trim */}
        <group ref={finLRef} position={[-0.34, -0.08, 0.16]}>
          <mesh position={[-0.22, -0.04, -0.04]} rotation={[0.12, 0.35, 0.15]} scale={[1.65, 0.22, 0.72]} castShadow>
            <sphereGeometry args={[0.18, 12, 10]} />
            <meshStandardMaterial color={flashCol ?? '#1b7a87'} roughness={0.38} metalness={0.25} />
          </mesh>
          <mesh position={[-0.38, -0.04, 0.02]} rotation={[0, 0.35, 0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#e6b34c" metalness={0.7} roughness={0.28} />
          </mesh>
        </group>

        <group ref={finRRef} position={[0.34, -0.08, 0.16]}>
          <mesh position={[0.22, -0.04, -0.04]} rotation={[0.12, -0.35, -0.15]} scale={[1.65, 0.22, 0.72]} castShadow>
            <sphereGeometry args={[0.18, 12, 10]} />
            <meshStandardMaterial color={flashCol ?? '#1b7a87'} roughness={0.38} metalness={0.25} />
          </mesh>
          <mesh position={[0.38, -0.04, 0.02]} rotation={[0, -0.35, 0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#e6b34c" metalness={0.7} roughness={0.28} />
          </mesh>
        </group>

        {/* Articulated curved tail & fluke */}
        <group ref={tailSegRef} position={[0, 0.02, -0.44]}>
          <mesh position={[0, 0.02, -0.22]} rotation={[Math.PI * 0.45, 0, 0]} castShadow>
            <coneGeometry args={[0.2, 0.56, 12]} />
            <meshStandardMaterial color={flashCol ?? '#1a7582'} roughness={0.36} metalness={0.2} />
          </mesh>
          {/* Left fluke blade */}
          <mesh position={[-0.22, 0.06, -0.48]} rotation={[0, -0.4, 0.08]} scale={[1.5, 0.16, 0.7]} castShadow>
            <sphereGeometry args={[0.19, 12, 8]} />
            <meshStandardMaterial color="#dfb04b" metalness={0.62} roughness={0.3} />
          </mesh>
          {/* Right fluke blade */}
          <mesh position={[0.22, 0.06, -0.48]} rotation={[0, 0.4, -0.08]} scale={[1.5, 0.16, 0.7]} castShadow>
            <sphereGeometry args={[0.19, 12, 8]} />
            <meshStandardMaterial color="#dfb04b" metalness={0.62} roughness={0.3} />
          </mesh>
        </group>

        {/* Nghinh Ông Protective Water Halo & Lantern Orbs */}
        <group ref={haloRef} position={[0, 0.08, -0.02]}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.6, 0.026, 8, 36]} />
            <meshBasicMaterial color="#4de8d6" transparent opacity={animState === 'cast' ? 0.9 : 0.48} />
          </mesh>
          {[0, 1, 2].map((i) => {
            const ang = (i / 3) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(ang) * 0.6, Math.sin(ang) * 0.6, 0]}>
                <sphereGeometry args={[0.06, 10, 10]} />
                <meshStandardMaterial
                  color="#ffcb66"
                  emissive="#f59e0b"
                  emissiveIntensity={animState === 'cast' ? 1.8 : 0.95}
                />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
};
