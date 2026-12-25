import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTurtleShellTexture } from './textures';
import type { HeroModelProps } from './types';

export const KimQuyModel: React.FC<HeroModelProps> = ({ animState, isFlashing }) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const flRef = useRef<THREE.Group>(null);
  const frRef = useRef<THREE.Group>(null);
  const blRef = useRef<THREE.Group>(null);
  const brRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const swirlRef = useRef<THREE.Group>(null);

  const shellTex = useMemo(() => getTurtleShellTexture(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    const isDeath = animState === 'death';
    const isWalk = animState === 'walk';
    const isAtk = animState === 'attack';
    const isCast = animState === 'cast';
    const isHit = animState === 'hit';

    // Root body motion
    let y = Math.sin(t * 2.6) * 0.035;
    let pitch = 0;
    let roll = 0;
    if (isWalk) {
      y = Math.abs(Math.sin(t * 7.5)) * 0.06;
      roll = Math.sin(t * 7.5) * 0.06;
    } else if (isAtk) {
      pitch = Math.sin(t * 11) * 0.14;
      rootRef.current.position.z = Math.sin(t * 11) * 0.14;
    } else if (isCast) {
      y = 0.24 + Math.sin(t * 6) * 0.08;
      roll = Math.sin(t * 5) * 0.05;
      rootRef.current.position.z = 0;
    } else if (isHit) {
      roll = Math.sin(t * 36) * 0.1;
      rootRef.current.position.z = -0.06;
    } else if (isDeath) {
      y = -0.05;
      pitch = -0.35;
      rootRef.current.position.z = 0;
    } else {
      rootRef.current.position.z = 0;
    }
    rootRef.current.position.y = 0.24 + y;
    rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, pitch, 0.2);
    rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, roll, 0.2);

    // Articulated head lunge & bob
    if (headRef.current) {
      const headZ = isAtk ? 0.56 + Math.max(0, Math.sin(t * 11)) * 0.16 : isCast ? 0.58 : 0.48;
      headRef.current.position.z = headZ;
      headRef.current.rotation.x = isCast ? -0.32 : Math.sin(t * 2.2) * 0.06;
      headRef.current.rotation.y = isWalk ? Math.sin(t * 3.7) * 0.12 : Math.sin(t * 1.4) * 0.08;
    }

    // 4 swimming/walking flippers
    const legSpeed = isWalk ? 8.5 : isCast ? 6 : 2.1;
    const legAmp = isWalk ? 0.42 : isCast ? 0.3 : 0.1;
    if (flRef.current) flRef.current.rotation.y = 0.35 + Math.sin(t * legSpeed) * legAmp;
    if (frRef.current) frRef.current.rotation.y = -0.35 - Math.sin(t * legSpeed + Math.PI) * legAmp;
    if (blRef.current) blRef.current.rotation.y = -0.35 + Math.sin(t * legSpeed + Math.PI) * legAmp * 0.85;
    if (brRef.current) brRef.current.rotation.y = 0.35 - Math.sin(t * legSpeed) * legAmp * 0.85;

    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 5) * 0.25;
    }
    if (swirlRef.current) {
      swirlRef.current.rotation.y += delta * (isCast ? 3.5 : 0.8);
    }
  });

  const flashCol = isFlashing ? '#fff6dd' : undefined;

  return (
    <group scale={0.92}>
      {/* Swirling jade Cổ Loa water ring around feet */}
      <group ref={swirlRef} position={[0, 0.2, 0]}>
        {[0, 1, 2].map((i) => {
          const ang = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} rotation={[-Math.PI / 2, 0, ang]} position={[0, 0, 0]}>
              <ringGeometry args={[0.58, 0.68, 12, 1, 0, Math.PI * 0.45]} />
              <meshBasicMaterial color="#4de8d6" transparent opacity={0.55} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
      </group>

      <group ref={rootRef} position={[0, 0.24, 0]}>
        {/* Plastron / Belly */}
        <mesh position={[0, 0.04, 0]} scale={[1.02, 0.38, 1.24]} castShadow receiveShadow>
          <sphereGeometry args={[0.42, 18, 12]} />
          <meshStandardMaterial color={flashCol ?? '#cfa04e'} roughness={0.5} metalness={0.28} />
        </mesh>

        {/* Ornate Domed Carapace with procedural Đông Sơn drum texture */}
        <mesh position={[0, 0.2, -0.02]} scale={[1.06, 0.62, 1.28]} castShadow receiveShadow>
          <sphereGeometry args={[0.46, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial
            map={shellTex}
            color={flashCol ?? '#ffffff'}
            metalness={0.52}
            roughness={0.28}
          />
        </mesh>

        {/* Thick carved bronze shell rim */}
        <mesh position={[0, 0.14, -0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1.08, 1.3, 1]} castShadow>
          <torusGeometry args={[0.45, 0.065, 10, 26]} />
          <meshStandardMaterial color="#b57d24" metalness={0.68} roughness={0.3} />
        </mesh>

        {/* Bronze lotus collar + glowing jade crest gem on shell crown */}
        <mesh position={[0, 0.455, -0.02]}>
          <cylinderGeometry args={[0.095, 0.125, 0.045, 12]} />
          <meshStandardMaterial color="#b57d24" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.52, -0.02]}>
          <octahedronGeometry args={[0.088, 0]} />
          <meshStandardMaterial
            color="#4ef5e2"
            emissive="#14b8a6"
            emissiveIntensity={animState === 'cast' ? 1.8 : 0.65}
            roughness={0.18}
          />
        </mesh>

        {/* Articulated Head & Neck */}
        <group ref={headRef} position={[0, 0.19, 0.48]}>
          {/* Neck */}
          <mesh rotation={[Math.PI * 0.36, 0, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.14, 0.3, 12]} />
            <meshStandardMaterial color={flashCol ?? '#d4a64a'} roughness={0.45} metalness={0.25} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.08, 0.16]} scale={[1.05, 0.85, 1.25]} castShadow>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshStandardMaterial color={flashCol ?? '#deb255'} roughness={0.42} metalness={0.25} />
          </mesh>
          {/* Golden ridge brow & tiny horns */}
          <mesh position={[0, 0.18, 0.12]} rotation={[0.4, 0, 0]}>
            <coneGeometry args={[0.045, 0.12, 6]} />
            <meshStandardMaterial color="#2dd4bf" emissive="#0d9488" emissiveIntensity={0.4} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.085, 0.12, 0.25]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshBasicMaterial color="#1b140d" />
          </mesh>
          <mesh position={[0.085, 0.12, 0.25]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshBasicMaterial color="#1b140d" />
          </mesh>
          {/* Gold eye glints */}
          <mesh position={[-0.09, 0.13, 0.27]}>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshBasicMaterial color="#fff7cc" />
          </mesh>
          <mesh position={[0.09, 0.13, 0.27]}>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshBasicMaterial color="#fff7cc" />
          </mesh>
        </group>

        {/* 4 Articulated Flippers / Legs */}
        <group ref={flRef} position={[-0.39, 0.09, 0.26]}>
          <mesh position={[-0.14, -0.02, 0.08]} rotation={[0.12, 0.3, -0.18]} scale={[1.4, 0.45, 0.85]} castShadow>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color={flashCol ?? '#cfa042'} roughness={0.42} metalness={0.3} />
          </mesh>
        </group>
        <group ref={frRef} position={[0.39, 0.09, 0.26]}>
          <mesh position={[0.14, -0.02, 0.08]} rotation={[0.12, -0.3, 0.18]} scale={[1.4, 0.45, 0.85]} castShadow>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color={flashCol ?? '#cfa042'} roughness={0.42} metalness={0.3} />
          </mesh>
        </group>
        <group ref={blRef} position={[-0.36, 0.08, -0.3]}>
          <mesh position={[-0.12, -0.02, -0.08]} rotation={[-0.1, -0.3, -0.15]} scale={[1.25, 0.42, 0.78]} castShadow>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color={flashCol ?? '#b98b34'} roughness={0.45} metalness={0.28} />
          </mesh>
        </group>
        <group ref={brRef} position={[0.36, 0.08, -0.3]}>
          <mesh position={[0.12, -0.02, -0.08]} rotation={[-0.1, 0.3, 0.15]} scale={[1.25, 0.42, 0.78]} castShadow>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color={flashCol ?? '#b98b34'} roughness={0.45} metalness={0.28} />
          </mesh>
        </group>

        {/* Articulated Tail */}
        <group ref={tailRef} position={[0, 0.09, -0.56]}>
          <mesh rotation={[-Math.PI * 0.46, 0, 0]} castShadow>
            <coneGeometry args={[0.065, 0.22, 8]} />
            <meshStandardMaterial color="#b98b34" roughness={0.48} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
