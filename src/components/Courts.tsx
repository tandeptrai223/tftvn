import * as T from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const courts = [
  { name: 'Bến hoa đào', colors: ['#548784', '#497878', '#455f77', '#39516a', '#9c9362', '#19313b'] },
  { name: 'Núi Đá Tản Viên', colors: ['#adc1ae', '#95af9d', '#83999d', '#75898c', '#213837', '#2c4437'] },
  {
    name: 'Làng Chài Nghinh Ông',
    colors: ['#47adc0', '#3a98ab', '#37749b', '#34618a', '#f5bd55', '#123f56'],
  },
  { name: 'Cổ Loa Pháo Đài', colors: ['#dfb47c', '#cfa06a', '#b78153', '#a46b4d', '#572413', '#713e26'] },
  { name: 'Tứ Phủ Điện', colors: ['#b64036', '#972838', '#70263b', '#632031', '#ffcb62', '#43182c'] },
  { name: 'Đại Nội Huế', colors: ['#236070', '#195263', '#283f66', '#213858', '#bb9560', '#121e39'] },
  { name: 'Đầm Dạ Trạch', colors: ['#347977','#286766','#295765','#274355','#ffe2a3','#133c48'] },
  {name:'Sân Đình Làng',colors:['#ab8452','#c39b62','#90664a','#926746','#ffdb81','#4a2e26']},
  {name:'Sơn Thủy Tranh Hùng',colors:['#46867b','#599e93','#295480','#35648a','#f5d796','#243052']},
  {name:'Hội Làng Ngày Tết',colors:['#a84832','#bc5938','#812941','#973147','#ffdc66','#452922']},
  {name:'Âm Phủ Sông Trăng',colors:['#635388','#7165a3','#3a335c','#423662','#efcdff','#171932']},
  {name:'Thần Trụ Trời',colors:['#758594','#8c9ca6','#496580','#53738d','#fbe1ad','#2e3448']},
];
export const HUE_COURT = 5;
export const MARSH = 6;
function scenery(id: number) {
  const parts: T.BufferGeometry[] = [];
  function put(g: T.BufferGeometry, x: number, y: number, z: number, c: string) {
    const geom = g.index ? g.toNonIndexed() : g;
    geom.translate(x, y, z);
    const a = new Float32Array(geom.attributes.position.count * 3),
      color = new T.Color(c);
    for (let i = 0; i < a.length; i += 3) color.toArray(a, i);
    geom.setAttribute('color', new T.BufferAttribute(a, 3));
    parts.push(geom);
  }
  const gold = '#efb554',
    red = '#bc3032',
    wood = '#6c3525',
    jade = '#15535a',
    stone = '#64766a';
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
    put(new T.BoxGeometry(w, h, d), x, y, z, c);
  const pillar = (x: number, y: number, z: number, r: number, h: number, c: string) =>
    put(new T.CylinderGeometry(r, r * 1.1, h, 8), x, y, z, c);
  const rock = (x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
    put(new T.DodecahedronGeometry(1).scale(w, h, d), x, y, z, c);
  for (const s of [-1, 1]) {
    box(s * 5.41, 0.09, 0, 0.12, 0.14, 11, gold);
    for (let j = 0; j < 16; j++) {
      const z = j * 0.68 - 5;
      box(s * 5.57, 0.16, z, 0.23, 0.34, 0.62, id === 4 ? red : id === 3 ? '#ad6238' : jade);
      if (j % 3 === 0) box(s * 5.57, 0.39, z, 0.24, 0.12, 0.24, gold);
    }
    if (id === 1 || (id===8&&s<0)) {
      for (let j = 0; j < 17; j++) {
        const x = s * (6.6 + 0.7 * Math.sin(j * 32)),
          z = j * 0.8 - 7,
          h = 0.6 + Math.pow(Math.cos(j * 9), 2) * 1.4;
        rock(x, 0, z, 0.95, h, 0.96, stone);
        rock(x, h * 0.75, z, 0.8, 0.36, 0.71, '#659247');
        for (let k = 0; k < 3; k++) {
          const bx = x + s * (0.6 + k * 0.23),
            by = h + 0.8 + 0.6 * Math.sin(k + j);
          pillar(bx, by / 2, z, 0.051, by, '#547929');
          for (let l = 0; l < 4; l++)
            put(
              new T.OctahedronGeometry(0.36).scale(1.4, 0.27, 0.48).rotateZ(l % 2 ? 0.45 : -0.45),
              bx + (l % 2 ? 0.28 : -0.28),
              by - l * 0.23,
              z,
              l % 2 ? '#89bb41' : '#286645',
            );
        }
      }
      for (const z of [-4, 3]) {
        const x = 6.12 * s;
        pillar(x, 0.62, z, 0.18, 1.24, stone);
        box(x, 1.35, z, 0.49, 0.56, 0.49, '#ffb33a');
        put(new T.ConeGeometry(0.64, 0.54, 4), x, 1.85, z, stone);
        rock(x, 2.15, z, 0.12, 0.18, 0.12, gold);
      }
      for (let j = 0; j < 7; j++) {
        const x = id === 8 ? -(6.6 + j * 1.45) : s * (2 + j * 1.6),
          z = id === 8 ? -10.8 - (j % 2) * 1.5 : -10,
          h = 2.7 + 1.7 * Math.cos(j * 14);
        rock(x, 0, z, 2.3, h, 2.0, '#446e62');
        rock(x, h * 0.78, z, 1.35, 0.58, 1.3, '#699b61');
      }
    }
    if (id === 2 || (id===8&&s>0)) {
      for (const z of [-5.2, 1.5, 5]) {
        const x = s * (id === 8 ? (z === 1.5 ? 9.15 : 8.05) : z === 1.5 ? 8.6 : 7.5);
        put(new T.CylinderGeometry(1, 0.7, 0.64, 10).scale(0.77, 1, 1.98), x, 0.04, z, wood);
        pillar(x, 1.55, z, 0.06, 3.18, wood);
        for (let j = 0; j < 8; j++)
          box(
            x + s * 0.52,
            2.76 - j * 0.24,
            z,
            0.51 + j * 0.099,
            0.225,
            0.09,
            j % 2 ? '#ffd689' : '#f3aa58',
          );
        box(x + s * 0.32, 3.14, z, 0.7, 0.32, 0.09, red);
      }
      if (id !== 8) {
        for (let j = 0; j < 10; j++)
          put(
            new T.ConeGeometry(0.23, 0.55, 3).rotateX(Math.PI),
            s * (0.32 + j * 0.55),
            1.4 + 0.008 * j * j,
            -5.7,
            [red, gold, '#4aecd0'][j % 3],
          );
        pillar(5.63 * s, 1.2, -5.7, 0.07, 2.5, wood);
      } else {
        // Right coastal pennants run neatly along the outer harbor dock without crossing the hall.
        for (let j = 0; j < 6; j++)
          put(
            new T.ConeGeometry(0.21, 0.48, 3).rotateX(Math.PI),
            6.5 + j * 0.65,
            1.85 + 0.04 * Math.sin(j * 1.1),
            -6.2,
            [red, gold, '#4aecd0'][j % 3],
          );
        pillar(6.45, 1.05, -6.2, 0.07, 2.25, wood);
        pillar(10.0, 1.05, -6.2, 0.07, 2.25, wood);
      }
      const x = s * 6.85;
      rock(x, 0.01, -1.2, 0.78, 0.48, 1.95, '#2b6f94');
      rock(x + 0.25, 0.07, -0.1, 0.72, 0.28, 0.85, '#9ce8f5');
      for (const k of [-1, 1]) rock(x + 0.45 * k, 0.12, -3.2 + k * 0.9, 0.62, 0.14, 0.48, '#55b8d4');
      // Extra white sea-foam crescent rings on the open right sea
      if (id === 8) {
        for (const [fx, fz, fr] of [[8.8, -2.1, 1.15], [9.4, 3.6, 0.95], [7.2, 5.9, 0.8]] as const) {
          put(new T.TorusGeometry(fr, 0.07, 6, 20).rotateX(Math.PI / 2), fx, -0.16, fz, '#d4fbff');
        }
      }
    }
    if (id === 3) {
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 16; k++) {
          const x = s * (6.1 + j * 0.92),
            z = k * 0.84 - 7.7 + j * 0.45;
          box(x, 0.25, z, 0.96, 1 + j * 0.33, 0.88, '#a65f37');
          box(x, 0.89 + j * 0.165, z, 0.81, 0.3, 0.48, '#d09456');
        }
      for (const z of [-5, 3]) {
        const x = 6.48 * s;
        pillar(x, 0.97, z, 0.86, 2.35, '#8b482c');
        pillar(x, 2.15, z, 1, 0.29, '#cf8447');
        box(x, 2.45, z, 0.18, 0.15, 1.81, wood);
        for (const k of [-1, 1])
          put(new T.BoxGeometry(0.92, 0.16, 0.14).rotateY(k * 0.46), x + k * 0.4, 2.52, z - 0.32, gold);
        put(new T.ConeGeometry(0.18, 0.45, 5).rotateX(-Math.PI / 2), x, 2.44, z - 1, '#ddd8c4');
        pillar(x + s * 0.64, 2.86, z, 0.055, 2.26, wood);
        box(x + s * 1.22, 3.67, z, 1.16, 0.7, 0.06, red);
        rock(x + s * 1.22, 3.67, z, 0.18, 0.19, 0.07, gold);
      }
    }
    if (id === 4) {
      for (let j = 0; j < 26; j++) {
        const x = s * (6.2 + 0.55 * (j % 4)),
          z = j * 0.45 - 5.5;
        pillar(x, -0.16, z, 0.45, 0.09, '#387b50');
        for (let k = 0; k < 6; k++)
          put(
            new T.OctahedronGeometry(0.34)
              .scale(0.4, 1, 0.46)
              .rotateZ(0.73)
              .rotateY((k * Math.PI) / 3),
            x + 0.19 * Math.cos((k * Math.PI) / 3),
            0.1,
            z - 0.19 * Math.sin((k * Math.PI) / 3),
            k % 2 ? '#f57897' : '#ffbdc7',
          );
        rock(x, 0.24, z, 0.12, 0.16, 0.12, gold);
      }
      for (let k = 0; k < 4; k++) {
        const x = s * (1.16 + k * 1.53);
        pillar(x, 1.2, -6.42, 0.15, 2.6, red);
        pillar(x, 0.28, -6.42, 0.25, 0.56, gold);
        box(x, 1.37, -6.8, 1.38, 2.8, 0.16, [red, '#237958', '#2767ae', '#c48537'][k]);
        rock(x, 1.65, -6.65, 0.39, 0.39, 0.11, gold);
      }
    }
  }
  if (id === 4) {
    for (let j = 0; j < 2; j++)
      for (let k = -25; k <= 25; k++) {
        const w = j ? 0.136 : 0.26,
          x = k * w,
          y = 2.73 + j * 0.91 + 0.64 * (k / 25) ** 6;
        put(
          new T.CylinderGeometry(w * 0.64, w * 0.63, 2.02, 7).rotateX(1.15),
          x,
          y,
          -6.4,
          k % 2 ? jade : '#237777',
        );
        box(x, y - 0.38, -5.48, w, 0.12, 0.15, gold);
        box(x, y + 0.44, -7.28, w, 0.14, 0.13, gold);
      }
  }
  if (id === 3)
    for (let j = 0; j < 180; j++) {
      const t = j * 0.084,
        r = 1 + j * 0.026;
      box(Math.cos(t) * r, 0.27, -11.6 + Math.sin(t) * r, 0.51, 1.2, 0.51, '#bb7044');
    }
  if(id===7||id===9){
    const holiday=id===9;
    for(const s of [-1,1]){
      pillar(s*5.6,1,-6.2,.32,3,wood);
      for(let k=0;k<10;k++){
        const a=k*2.4;
        rock(s*5.9+Math.cos(a),2.6+.8*Math.sin(k*9),-6+Math.sin(a),1.28,.92,1,holiday?(k%2?'#f89daf':'#ca4158'):(k%2?'#416637':'#84a744'));
      }
      for(let i=0;i<9;i++){
        const z=i*1.23-4.6;
        box(s*5.98,.2,z,.67,.49,.64,holiday?'#28744e':'#954333');
        box(s*5.98,.46,z,.69,.035,.085,gold);
        if(holiday)box(s*5.98,.46,z,.085,.04,.68,gold);
      }
    }
    for(let j=-4;j<=4;j++){
      pillar(j,1,-6.8,.115,2.24,red);pillar(j,.21,-6.8,.23,.42,stone);
    }
    for(let j=-22;j<=22;j++){
      const x=j*.207,y=2.23+.67*(j/22)**6;
      for(const side of [-1,1])
        put(new T.CylinderGeometry(.135,.135,1.88,6).rotateX(side*1.14),x,y,-6.81+side*.85,j%2?'#ac4626':'#d76a32');
      box(x,y+.41,-6.81,.22,.14,.14,gold);
    }
    put(new T.CylinderGeometry(.73,.73,.65,32).rotateX(Math.PI/2),0,1.05,-6,gold);
    put(new T.TorusGeometry(.59,.025,5,32),0,1.05,-5.66,wood);
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7;
      put(new T.ConeGeometry(.075,.38,3).rotateZ(-a),.26*Math.sin(a),1.05+.26*Math.cos(a),-5.65,wood);
    }
  }
  if(id===11)for(let j=-3;j<=3;j++){
    const x=1.75*j,h=3.9-Math.abs(j)*.64;
    pillar(x,h*.5,-6.53,.55,h,'#556078');
    for(const k of [.2,h-.27,h])pillar(x,k,-6.53,.67,.135,gold);
    for(let k=-3;k<=3;k++)rock(x+k*.37,h-.5+.2*Math.sin(k*5),-6.31,.6,.21,.46,'#b6d2df');
  }
  if(id===10)for(const side of [-1,1])for(let j=0;j<14;j++){
    const x=side*(6.07+Math.sin(j*5)**2*1.5),z=j*.84-6;
    pillar(x,.05,z,.27,.18,'#b04268');
    rock(x,.23,z,.155,.28,.155,'#ffd687');
  }
  if (id === MARSH) {
    // Moon bridge and reed beds sit outside the playable hexes.
    for(let i=-22;i<=22;i++){
      const x=i*.27, y=1.05-.026*x*x;
      box(x,y,-6.55,.28,.32,1.54,i%3?'#692a28':'#963c30');
      for(const z of [-7.21,-5.87]){
        box(x,y+.56,z,.29,.08,.09,gold);
        if(i%2===0) {
          pillar(x,y+.27,z,.054,.6,red);
          rock(x,y+.67,z,.072,.11,.072,'#ffe092');
        }
      }
      if(i%5===0) pillar(x,y/2-.18,-6.5,.18,y+.41,'#57302e');
    }
    for (const s of [-1,1]){
      for(let i=0;i<36;i++){
        const z=-6+i*.33, x=s*(6.15+1.83*Math.sin(i*12.27)**2);
        const r=.27+.17*Math.cos(i*2)**2;
        pillar(x,-.225,z,r,.055,i%2?'#257967':'#3d9380');
        if(i%3===0){
          pillar(x,.03,z,.021,.5,jade);
          for(let k=0;k<9;k++){
            const a=k*Math.PI*2/9;
            put(new T.SphereGeometry(1,6,4).scale(.106,.21,.064).rotateX(1.02).rotateY(a),
              x+.144*Math.sin(a),.34,z+.144*Math.cos(a),k%2?'#ff86bc':'#ffc6c9');
          }
          rock(x,.39,z,.113,.105,.113,'#ffdb63');
        }else if(i%2){
          for(let j=-1;j<=1;j++){
            const h=.7+.64*Math.sin(i+j)**2;
            pillar(x+j*.08,h*.5-.24,z,.019,h,'#85aa71');
            rock(x+j*.08,h-.2,z,.049,.18,.049,'#ffdab0');
          }
        }
      }
    }
  }
  return mergeGeometries(parts);
}
export function CourtDecor({ id }: { id: number }) {
  const geo = useMemo(() => scenery(id), [id]);
  const flames = useRef<T.Group>(null);
  const particles = useRef<T.Points>(null!);
  const positions = useMemo(
    () =>
      Float32Array.from({ length: 360 }, (_, i) =>
        i % 3 === 0
          ? (i % 2 ? 1 : -1) * (5.91 + 1.9 * Math.cos(i * 26) ** 2)
          : i % 3 === 1
            ? (i * 0.151) % 4
            : 5.8 * Math.sin(i * 17),
      ),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    particles.current.position.x = 0.18 * Math.sin(t);
    const pos = particles.current.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++)
      pos.setY(i, (((i * 0.623 + t * (id === MARSH ? .18 : id === 3 ? 0.57 : -0.41)) % 4) + 4) % 4);
    pos.needsUpdate = true;
    flames.current?.children.forEach((o, i) => {
      o.scale.y = 1 + 0.2 * Math.sin(t * 12 + i) + 0.12 * Math.sin(t * 17);
      o.rotation.z = 0.1 * Math.cos(t * 8 + i);
    });
  });
  return (
    <>
      {(id===MARSH||id===10) && <group position={[0,3,-8.6]}>
        <mesh><circleGeometry args={[1.43,64]}/><meshBasicMaterial color="#ffe8ae" /></mesh>
        <mesh><ringGeometry args={[1.49,1.52,64]}/><meshBasicMaterial color="#f9a963"/></mesh>
        <mesh><circleGeometry args={[1.87,64]}/><meshBasicMaterial transparent opacity={.12} color="#fff7b1" depthWrite={false}/></mesh>
      </group>}
      <mesh geometry={geo}>
        <meshStandardMaterial vertexColors roughness={0.84} flatShading />
      </mesh>
      {id === 3 && (
        <group ref={flames}>
          {[-1, 1].flatMap((s) =>
            [-3.5, 2].map((z) => (
              <group key={s + ',' + z} position={[s * 5.74, 1, z]}>
                <mesh>
                  <cylinderGeometry args={[0.28, 0.14, 0.23, 8]} />
                  <meshStandardMaterial color="#563320" />
                </mesh>
                <mesh position={[0, 0.36, 0]}>
                  <coneGeometry args={[0.2, 0.68, 6]} />
                  <meshBasicMaterial color="#ff8423" />
                </mesh>
                <mesh position={[0, 0.27, 0.08]}>
                  <coneGeometry args={[0.16, 0.39, 5]} />
                  <meshBasicMaterial color="#ffea6a" />
                </mesh>
              </group>
            )),
          )}
        </group>
      )}
      <points ref={particles}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={id === 4 ? 0.094 : 0.054}
          color={id === MARSH ? '#fff29d' : ['', '#cff869', '#fff9c9', '#ffb542', '#ff9ab0','','','#ffcf77','#d1faff','#ff7991','#b499ef','#e6fbff'][id]}
          transparent
          opacity={0.8}
          depthWrite={false}
        />
      </points>
    </>
  );
}
