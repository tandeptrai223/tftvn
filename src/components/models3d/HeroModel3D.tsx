import { Spirit } from './Spirits';
import { regalia } from './regalia';
import { Legend } from './Legends';
import { SonTinhModel } from './SonTinhModel';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { HERO_MAP, type HeroId } from '../../data/heroes';
import type { HeroModelProps } from './types';

export const starSize = [0, 1, 1.1, 1.18];
function Radiance() {
  const rays = useRef<T.InstancedMesh>(null!);
  const o = useMemo(() => new T.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    rays.current.rotation.y = t * 0.78;
    for (let i = 0; i < 16; i++) {
      o.position.set(0.77 * Math.sin(i * 2.4), 0, 0.77 * Math.cos(i * 2.4));
      o.position.y = 0.12 + ((i * 0.416 + t * 0.74) % 1.84);
      o.scale.setScalar(0.58 + 0.43 * Math.sin(i + 4 * t));
      o.updateMatrix();
      rays.current.setMatrixAt(i, o.matrix);
    }
    rays.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={rays} args={[undefined, undefined, 16]} frustumCulled={false}>
        <octahedronGeometry args={[0.026]} />
        <meshBasicMaterial color="#ffec80" />
      </instancedMesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.063, 0]}>
        <ringGeometry args={[0.712, 0.756, 64]} />
        <meshBasicMaterial color="#ffdb45" side={T.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry args={[0.88, 0.69, 0.82, 48, 1, true]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          side={T.DoubleSide}
          vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader="varying vec2 v;void main(){gl_FragColor=vec4(1.,.55,.055,pow(1.-v.y,3.)*(.26+.17*pow(abs(sin(v.x*75.398)),8.)));}"
        />
      </mesh>
    </>
  );
}

export function HeroModel3D(props: HeroModelProps & { heroId: HeroId; preview?: boolean; scrub?: number }) {
  const original = HERO_MAP[props.heroId];
  if (original.rig) {
    const scale = .84 + original.cost*.045;
    return <group scale={scale}>
      <HeroModel3D {...props} heroId={original.rig} />
      <mesh position={[0,.075,0]} rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[.33,.364,6]}/><meshBasicMaterial color={original.accentColor}/>
      </mesh>
    </group>;
  }
  const id = props.heroId;
  return (
    <>
      {id === 'dai_bang' ? (
        <Legend {...props} />
      ) : id === 'thanh_giong' ? (
        <Spirit {...props}>
          <SonTinhModel {...props} />
        </Spirit>
      ) : regalia[id] ? (
        <SonTinhModel {...props} />
      ) : (
        <Spirit {...props} />
      )}
      {props.star === 3 && <Radiance />}
    </>
  );
}
