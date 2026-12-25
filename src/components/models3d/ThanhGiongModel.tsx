import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HeroModelProps } from './types';

export const ThanhGiongModel: React.FC<HeroModelProps> = ({ animState, isFlashing }) => {
  const horseRef = useRef<THREE.Group>(null);
  const legFL = useRef<THREE.Group>(null);
  const legFR = useRef<THREE.Group>(null);
  const legBL = useRef<THREE.Group>(null);
  const legBR = useRef<THREE.Group>(null);
  const riderArmRef = useRef<THREE.Group>(null);
  const capeRef = useRef<THREE.Mesh>(null);
  const flameRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!horseRef.current) return;

    const isWalk = animState === 'walk';
    const isAtk = animState === 'attack';
    const isCast = animState === 'cast';
    const isDeath = animState === 'death';

    // Galloping Iron Horse motion!
    const gallopSpd = isCast ? 14 : isWalk ? 10 : isAtk ? 8 : 3.2;
    const gallopAmp = isCast ? 0.65 : isWalk ? 0.48 : 0.14;

    if (isCast) {
      horseRef.current.position.y = 0.6 + Math.abs(Math.sin(t * 7)) * 0.28;
      horseRef.current.rotation.x = -0.32 + Math.sin(t * 7) * 0.14;
    } else if (isWalk) {
      horseRef.current.position.y = 0.48 + Math.abs(Math.sin(t * gallopSpd)) * 0.08;
      horseRef.current.rotation.x = Math.sin(t * gallopSpd) * 0.08;
    } else if (isAtk) {
      horseRef.current.position.y = 0.5 + Math.sin(t * 10) * 0.08;
      horseRef.current.rotation.x = -0.18 * Math.max(0, Math.sin(t * 10));
    } else if (isDeath) {
      horseRef.current.position.y = 0.26;
      horseRef.current.rotation.z = 1.2;
    } else {
      horseRef.current.position.y = 0.48 + Math.sin(t * 2.5) * 0.03;
      horseRef.current.rotation.x = Math.sin(t * 2.5) * 0.02;
      horseRef.current.rotation.z = 0;
    }

    if (legFL.current) legFL.current.rotation.x = Math.sin(t * gallopSpd) * gallopAmp;
    if (legFR.current) legFR.current.rotation.x = Math.sin(t * gallopSpd + 0.8) * gallopAmp;
    if (legBL.current) legBL.current.rotation.x = -Math.sin(t * gallopSpd) * gallopAmp;
    if (legBR.current) legBR.current.rotation.x = -Math.sin(t * gallopSpd + 0.8) * gallopAmp;

    // Rider arm swinging golden tre ngà bamboo staff
    if (riderArmRef.current) {
      if (isAtk) {
        riderArmRef.current.rotation.x = -1.2 + Math.sin(t * 12) * 1.15;
      } else if (isCast) {
        riderArmRef.current.rotation.x = -2.1 + Math.sin(t * 10) * 0.3;
      } else {
        riderArmRef.current.rotation.x = -0.55 + Math.sin(t * 2.8) * 0.08;
      }
    }

    if (capeRef.current) {
      capeRef.current.rotation.x = 0.58 + Math.sin(t * (isCast || isWalk ? 11 : 4)) * (isCast ? 0.22 : 0.08);
    }

    if (flameRef.current) {
      const fShow = isCast || isAtk;
      const fs = fShow ? 1 + Math.sin(t * 24) * 0.25 : 0.32 + Math.sin(t * 8) * 0.08;
      flameRef.current.scale.set(fs, fs * (fShow ? 1.4 : 0.7), fs);
    }
  });

  const flashCol = isFlashing ? '#fff1d6' : undefined;

  return (
    <group scale={0.9}>
      <group ref={horseRef} position={[0, 0.48, 0]}>
        {/* === IRON WARHORSE === */}
        {/* Horse barrel torso */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.23, 0.58, 10, 16]} />
          <meshStandardMaterial color={flashCol ?? '#383e47'} metalness={0.68} roughness={0.32} />
        </mesh>
        {/* Gold saddle trim */}
        <mesh position={[0, 0.22, -0.02]}>
          <boxGeometry args={[0.38, 0.14, 0.38]} />
          <meshStandardMaterial color="#b83426" roughness={0.6} />
        </mesh>
        {/* Horse chest armor plate */}
        <mesh position={[0, 0.1, 0.36]} scale={[1.05, 0.9, 0.6]}>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshStandardMaterial color="#c99536" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Arched Iron Horse Neck & Head */}
        <group position={[0, 0.34, 0.42]}>
          <mesh rotation={[0.45, 0, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.16, 0.42, 10]} />
            <meshStandardMaterial color="#3c434d" metalness={0.68} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.22, 0.18]} rotation={[Math.PI * 0.6, 0, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.125, 0.34, 10]} />
            <meshStandardMaterial color="#333942" metalness={0.7} roughness={0.28} />
          </mesh>
          {/* Glowing fierce horse eyes */}
          <mesh position={[-0.08, 0.28, 0.16]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#fb923c" />
          </mesh>
          <mesh position={[0.08, 0.28, 0.16]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#fb923c" />
          </mesh>
          {/* Layered stylized flame breath in front of muzzle */}
          <group ref={flameRef} position={[0, 0.1, 0.54]} rotation={[Math.PI * 0.56, 0, 0]}>
            <mesh>
              <coneGeometry args={[0.15, 0.44, 10]} />
              <meshBasicMaterial color="#f97316" transparent opacity={0.65} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <coneGeometry args={[0.095, 0.34, 8]} />
              <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={0.9} />
            </mesh>
          </group>
        </group>

        {/* 4 Articulated Iron Legs */}
        <group ref={legFL} position={[-0.14, -0.06, 0.32]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.045, 0.44, 8]} />
            <meshStandardMaterial color="#2f353d" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
        <group ref={legFR} position={[0.14, -0.06, 0.32]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.045, 0.44, 8]} />
            <meshStandardMaterial color="#2f353d" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
        <group ref={legBL} position={[-0.14, -0.06, -0.32]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.045, 0.44, 8]} />
            <meshStandardMaterial color="#2f353d" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
        <group ref={legBR} position={[0.14, -0.06, -0.32]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.045, 0.44, 8]} />
            <meshStandardMaterial color="#2f353d" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
        {/* Flowing tail */}
        <mesh position={[0, 0.06, -0.54]} rotation={[-0.75, 0, 0]}>
          <coneGeometry args={[0.075, 0.36, 7]} />
          <meshStandardMaterial color="#252930" roughness={0.6} />
        </mesh>

        {/* === HEROIC RIDER: THÁNH GIÓNG === */}
        <group position={[0, 0.3, -0.04]}>
          {/* Armored Torso */}
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.16, 0.42, 10]} />
            <meshStandardMaterial color="#b9832f" metalness={0.72} roughness={0.3} />
          </mesh>
          {/* Billowing Cinnabar Red Cape */}
          <mesh ref={capeRef} position={[0, 0.24, -0.18]} rotation={[0.58, 0, 0]} castShadow>
            <boxGeometry args={[0.38, 0.64, 0.05]} />
            <meshStandardMaterial color="#d13d2a" roughness={0.65} />
          </mesh>
          {/* Head & Golden Headband */}
          <group position={[0, 0.62, 0.02]}>
            <mesh castShadow>
              <sphereGeometry args={[0.145, 14, 12]} />
              <meshStandardMaterial color={flashCol ?? '#cfa078'} roughness={0.58} />
            </mesh>
            {/* Dark hair topknot */}
            <mesh position={[0, 0.15, -0.04]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#1d1714" roughness={0.75} />
            </mesh>
            {/* Golden warrior headband */}
            <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.14, 0.025, 8, 18]} />
              <meshStandardMaterial color="#f5c04a" metalness={0.75} roughness={0.25} />
            </mesh>
            {/* Eyes */}
            <mesh position={[-0.05, 0.02, 0.13]}>
              <sphereGeometry args={[0.017, 8, 8]} />
              <meshBasicMaterial color="#16100c" />
            </mesh>
            <mesh position={[0.05, 0.02, 0.13]}>
              <sphereGeometry args={[0.017, 8, 8]} />
              <meshBasicMaterial color="#16100c" />
            </mesh>
          </group>

          {/* Left Arm holding reins */}
          <mesh position={[-0.22, 0.28, 0.12]} rotation={[0.8, 0, 0.2]}>
            <cylinderGeometry args={[0.055, 0.06, 0.34, 8]} />
            <meshStandardMaterial color="#8f6322" metalness={0.6} roughness={0.35} />
          </mesh>

          {/* Right Arm + Iconic Glowing Tre Ngà Bamboo Staff! */}
          <group ref={riderArmRef} position={[0.24, 0.38, 0]}>
            <mesh position={[0, -0.16, 0.04]} castShadow>
              <cylinderGeometry args={[0.06, 0.065, 0.34, 8]} />
              <meshStandardMaterial color="#8f6322" metalness={0.6} roughness={0.35} />
            </mesh>
            {/* Segmented Golden-Jade Bamboo Staff */}
            <group position={[0.02, -0.12, 0.16]} rotation={[Math.PI * 0.38, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.042, 0.048, 1.48, 8]} />
                <meshStandardMaterial
                  color="#c9cf4e"
                  emissive="#ca8a04"
                  emissiveIntensity={animState === 'cast' ? 1.15 : 0.35}
                  roughness={0.32}
                />
              </mesh>
              {[-0.45, -0.15, 0.15, 0.45].map((ny) => (
                <mesh key={ny} position={[0, ny, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.048, 0.012, 6, 12]} />
                  <meshStandardMaterial color="#4d7c0f" roughness={0.5} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
