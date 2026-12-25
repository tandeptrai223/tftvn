import {useFrame} from '@react-three/fiber';
import {useRef} from 'react';
import * as T from 'three';

export function Ascension({level}:{level:number}){
 const ring=useRef<T.Group>(null!);
 useFrame(({clock})=>{ring.current.rotation.y=clock.elapsedTime*.74});
 const gold=level>=3;
 return <group ref={ring} position={[0,.045,0]}>
  <mesh rotation={[-Math.PI/2,0,0]}>
   <ringGeometry args={[.62,.65,48]}/>
   <meshBasicMaterial color={gold?'#ffce60':'#74fbdc'} side={T.DoubleSide} transparent opacity={.9}/>
  </mesh>
  {level>=4&&<mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.79,.815,level===5?12:8]}/><meshBasicMaterial color={level===5?"#ff8ace":"#55e6ff"} side={T.DoubleSide}/></mesh>}
  {gold && <mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.73,.745,48]}/><meshBasicMaterial color="#ffec92" side={T.DoubleSide}/></mesh>}
  {Array.from({length:gold?8:4},(_,i)=><group key={i} rotation={[0,i*Math.PI/(gold?4:2),0]}>
    <mesh position={[.64,i%2?.28:.09,0]} scale={[.04,gold?.124:.065,.04]}>
      <octahedronGeometry/><meshBasicMaterial color={gold?'#fff49a':'#78ffef'} />
    </mesh>
  </group>)}
 </group>
}
