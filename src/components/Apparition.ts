import * as T from 'three';
import { HERO_MAP, type HeroId } from '../data/heroes';
type V = [number, number, number];
const gold = '#ffb633',
  ice = '#afffff',
  white = '#fff5cb',
  red = '#ff4016',
  aqua = '#00ccc9',
  blue = '#126ac7',
  pink = '#ff4eab',
  leaf = '#3fe19b';
const cache = new Map<string, T.BufferGeometry>();
const pi = Math.PI,
  tau = 2 * pi;
export function magnitude(id: HeroId, star: number) {
  return [0.0, 0.73, 0.84, 0.91, 1.07, 1.24][HERO_MAP[id].cost] * (1 + (star - 1) * 0.055);
}
// One indexed mesh per story motif. Vertex delays sweep the light from root to tip.
export function apparition(id: HeroId, board: boolean) {
  const key = id + board;
  const prior = cache.get(key);
  if (prior) return prior;
  const xyz: number[] = [],
    colors: number[] = [],
    index: number[] = [],
    times: number[] = [];
  const hue = HERO_MAP[id].skill.color;
  const c = new T.Color();
  let delay = 0;
  function add(g: T.BufferGeometry, color: string) {
    const base = xyz.length / 3;
    const a = g.attributes.position;
    c.set(color);
    for (let i = 0; i < a.count; i++) {
      xyz.push(a.getX(i), a.getY(i), a.getZ(i));
      colors.push(c.r, c.g, c.b);
      times.push(delay);
    }
    if (g.index) for (const i of g.index.array) index.push(i + base);
    else for (let i = 0; i < a.count; i++) index.push(base + i);
  }
  function oval(color: string, p: V, x: number, y = x, z = x, roll = 0, turn = 0) {
    add(
      new T.SphereGeometry(1, board ? 8 : 14, board ? 5 : 9)
        .scale(x, y, z)
        .rotateZ(roll)
        .rotateY(turn)
        .translate(...p),
      color,
    );
  }
  function spike(color: string, a: V, b: V, r: number, end = 0) {
    const origin = new T.Vector3(...a),
      v = new T.Vector3(...b).sub(origin);
    const g = new T.CylinderGeometry(end, r, v.length(), board ? 6 : 9);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()));
    add(g.translate(...origin.addScaledVector(v, 0.5).toArray()), color);
  }
  function line(color: string, r: number, ...ps: V[]) {
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(ps.map((v) => new T.Vector3(...v))),
        ps.length * (board ? 2 : 4),
        r,
        board ? 4 : 6,
      ),
      color,
    );
  }
  function hoop(color: string, p: V, r: number, thick = 0.022, tilt = 0) {
    add(new T.TorusGeometry(r, thick, 5, board ? 32 : 64).rotateX(tilt).translate(...p), color);
  }
  function orbit(n: number, fn: (a: number, k: number) => void) {
    for (let i = 0; i < n; i++) {
      delay = (i % 4) * 0.037;
      fn((tau * i) / n, i);
    }
    delay = 0;
  }
  function polar(a: number, r: number, y: number): V {
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  }
  // Tapered strips with a raised central vein. Used for leaves and silk.
  function blade(path: (t: number) => V, width: number, base: string, tip: string, steps = board ? 5 : 9) {
    const lo = new T.Color(base),
      hi = new T.Color(tip);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps,
        [x, y, z] = path(t),
        [nx, ny] = path(Math.min(1, t + 0.01));
      const w = width * Math.pow(Math.sin(pi * t), 0.72);
      const angle = Math.atan2(ny - y, nx - x);
      for (const edge of [-1, 0, 1]) {
        const m = xyz.length / 3;
        xyz.push(
          x - edge * w * Math.sin(angle),
          y + edge * w * Math.cos(angle),
          z + (edge === 0 ? w * 0.57 : 0),
        );
        c.copy(lo)
          .lerp(hi, t)
          .multiplyScalar(edge === 0 ? 1.64 : edge > 0 ? 0.59 : 0.95);
        colors.push(c.r, c.g, c.b);
        times.push(delay);
        if (k && edge > -1) index.push(m - 4, m - 3, m, m, m - 1, m - 4);
      }
    }
  }
  function dragon() {
    const sea = id === 'long_vuong',
      scales = sea ? '#087cd4' : '#008b78',
      crest = sea ? ice : gold;
    const arc = new T.CatmullRomCurve3(
      [
        [1.6, 0.08, 0.06],
        [1.07, 0.32, 0.8],
        [-0.54, 0.5, 1.02],
        [-1.32, 0.82, 0.12],
        [-0.85, 1.14, -0.95],
        [0.52, 1.32, -1.16],
        [1.28, 1.71, -0.53],
        [1.17, 2.08, 0.23],
        [0.67, 2.23, 0.47],
      ].map((p) => new T.Vector3(...p)),
    );
    const n = board ? 48 : 92,
      body = new T.TubeGeometry(arc, n, 1, board ? 8 : 14, false);
    const a = body.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const u = body.attributes.uv.getX(i),
        v = arc.getPointAt(u);
      const r = 0.042 + 0.188 * Math.sqrt(u) + 0.013 * Math.sin(145 * u);
      a.setXYZ(i, v.x + (a.getX(i) - v.x) * r, v.y + (a.getY(i) - v.y) * r, v.z + (a.getZ(i) - v.z) * r);
      times.push(u * 0.23);
      c.set(a.getY(i) < v.y - r * 0.59 ? crest : scales);
      colors.push(c.r, c.g, c.b);
      xyz.push(a.getX(i), a.getY(i), a.getZ(i));
    }
    index.push(...body.index!.array);
    for (let j = 1; j < 27; j++) {
      const u = j / 27,
        v = arc.getPointAt(u),
        r = 0.043 + 0.186 * Math.sqrt(u);
      const t = arc.getTangentAt(u);
      delay = u * 0.22;
      spike(
        j % 3 ? crest : gold,
        [v.x, v.y + r * 0.77, v.z],
        [v.x - 0.24 * t.x, v.y + 2.02 * r, v.z - 0.24 * t.z],
        r * 0.51,
      );
      if (j % 2 === 0)
        for (const s of [-1, 1]) {
          const p: V = [v.x + s * t.z * r * 0.91, v.y, v.z - s * t.x * r * 0.91];
          spike(aqua, p, [p[0] - 0.16 * t.x, p[1] + 0.07, p[2] - 0.16 * t.z], 0.058);
        }
    }
    delay = 0.21;
    oval(scales, [0.588, 2.225, 0.512], 0.37, 0.298, 0.346);
    oval(aqua, [0.369, 2.174, 0.705], 0.316, 0.157, 0.229, -0.1, 0.68);
    oval('#102149', [0.313, 2.048, 0.737], 0.264, 0.086, 0.182, 0.06, 0.65);
    oval(crest, [0.321, 1.966, 0.69], 0.269, 0.062, 0.158, 0.17, 0.65);
    for (const s of [-1, 1]) {
      const x = 0.486 + s * 0.216,
        z = 0.715 + s * 0.16;
      oval('#04254a', [x, 2.284, z], 0.135, 0.084, 0.08, s * 0.32, 0.71);
      oval(gold, [x - 0.055, 2.284, z + 0.07], 0.095, 0.052, 0.069, s * 0.35, 0.67);
      oval(white, [x - 0.084, 2.295, z + 0.1], 0.039);
      spike(crest, [x - 0.1, 2.342, z + 0.015], [x + 0.234 + s * 0.14, 2.445, z - 0.111], 0.071);
      spike(
        white,
        [0.277 + s * 0.125, 2.125, 0.818 + s * 0.079],
        [0.241 + s * 0.112, 2.005, 0.841 + s * 0.078],
        0.043,
      );
      const horn: V = [0.85 + s * 0.329, 2.675, 0.299 + s * 0.281];
      spike(gold, [0.601 + s * 0.184, 2.399, 0.456 + s * 0.156], horn, 0.081, 0.033);
      spike(white, horn, [1.02 + s * 0.429, 2.857, 0.151 + s * 0.279], 0.037);
      spike(gold, horn, [0.835 + s * 0.455, 2.812, 0.37 + s * 0.237], 0.039);
      for (let j = 0; j < 5; j++)
        spike(
          j % 2 ? crest : aqua,
          [x + 0.084, 2.31 - 0.067 * j, z - 0.083],
          [x + 0.32 + s * 0.26, 2.58 - 0.153 * j, z - 0.41 + s * 0.24],
          0.099,
        );
      line(
        gold,
        0.016,
        [0.23 + s * 0.114, 2.167, 0.777 + s * 0.106],
        [0.024 + s * 0.345, 2.119, 0.872 + s * 0.239],
        [-0.29 + s * 0.627, 2.307, 0.933 + s * 0.34],
        [-0.23 + s * 0.861, 2.488, 0.77 + s * 0.379],
      );
    }
    for (let j = 0; j < 5; j++) {
      line(
        crest,
        0.011,
        [0.357 + 0.065 * j, 1.944, 0.693],
        [0.354 + j * 0.041, 1.837, 0.57],
        [0.369 + j * 0.09, 1.724, 0.451],
      );
    }
    for (let j = 0; j < 4; j++) {
      line(
        sea ? ice : gold,
        0.016,
        [0.659, 2.397, 0.42],
        [1.09, 2.406 + 0.04 * j, 0.174],
        [1.58, 2.214 + 0.028 * j, -0.15],
        [1.81, 2.41 - 0.16 * j, -0.35],
      );
    }
    oval(white, [-0.055, 1.92, 0.984], 0.107);
    hoop(gold, [-0.055, 1.92, 0.984], 0.156, 0.013);
  }
  function bird(fire: boolean) {
    oval(fire ? red : gold, [0, 2.11, -0.47], 0.125, 0.24, 0.146);
    oval(white, [0, 2.34, -0.409], 0.108);
    spike(gold, [0, 2.35, -0.361], [0, 2.31, -0.114], 0.071);
    for (const side of [-1, 1])
      for (let j = 0; j < 9; j++) {
        delay = j * 0.019;
        const tip: V = [side * (1.57 - 0.101 * j), 2.79 - 0.135 * j, -0.66 + 0.022 * j];
        spike(j % 2 ? gold : fire ? red : white, [side * 0.081, 2.111 - 0.026 * j, -0.47], tip, 0.079);
        line(
          fire ? gold : white,
          0.018,
          [side * 0.066, 2.13, -0.41],
          [side * 0.55, 2.3 - 0.074 * j, -0.43],
          tip,
        );
      }
    for (let j = -2; j <= 2; j++)
      line(j % 2 ? gold : hue, 0.031, [0, 2, -0.52], [0.19 * j, 1.64, -1.02], [0.46 * j, 1.25, -1.23]);
  }
  function flower(n: number) {
    orbit(n, (a, i) => {
      const p = polar(a, 1.31, 0.76 + (i % 2) * 0.41);
      line(
        i % 2 ? pink : white,
        0.023,
        polar(a, 0.27, 0.15),
        polar(a - 0.24, 0.91, 0.447),
        p,
        polar(a + 0.24, 0.91, 0.447),
        polar(a, 0.27, 0.15),
      );
      spike(hue, polar(a, 0.34, 0.14), p, 0.149);
    });
  }
  function arrows(count: number) {
    for (let j = 0; j < count; j++) {
      const a = (j - (count - 1) / 2) * 0.215;
      delay = (j % 3) * 0.047;
      const y = id === 'an_duong_vuong' ? 0.12 * ((j % 3) - 1) : 1.16 + 0.22 * (j % 3);
      line(gold, 0.019, polar(a, 0.48, y), polar(a, 1.27, y), polar(a, 1.89, y));
      spike(white, polar(a, 1.75, y), polar(a, 2.219, y), 0.078);
      for (const s of [-1, 1]) spike(hue, polar(a, 0.83, y), polar(a + s * 0.17, 0.45, y + 0.1), 0.044);
    }
  }
  switch (id) {
    case 'ong_ba_bi':
      oval('#8d5126',[0,1,0],.62,.74,.51);
      hoop(gold,[0,1.57,0],.36,.069,pi/2);
      orbit(5,a=>spike('#ff733b',polar(a,.33,1.56),polar(a,.56,1.96),.138,.075));break;
    case 'so_dua':
      for(let i=-1;i<=1;i++){
        hoop(i?gold:white,[i*.88,1.28-.36*Math.abs(i),0],.426,.075);
        spike(leaf,[i*.88,1.3,0],[i*.88+.21,1.62,0],.131);
      }break;
    case 'chu_teu':
      orbit(7,(a,i)=>{line(i%2?blue:ice,.052,[0,.12,0],polar(a,.76,1.29),polar(a,1.58,.31));oval(ice,polar(a,1.66,.285),.094)});
      break;
    case 'banh_chung_banh_giay':
      for(const s of [-1,1]){
        spike(leaf,[s*.93,.22,0],[s*.93,2.03,0],.091,.091);
        spike(gold,[-.94,1.12+s*.9,0],[.94,1.12+s*.9,0],.077,.077);
      }
      hoop(white,[0,1.12,.04],.653,.111);break;
    case 'chang_ngoc_may_man':
      orbit(4,(a,i)=>hoop(gold,polar(a,.81,.51+i*.39),.25,.063));break;
    case 'thang_bom':
      for(let i=-4;i<=4;i++)blade(t=>[i*.348*t,.2+(1.89-.059*i*i)*t,0],.199,'#f48529',white);break;
    case 'co_tien_oc':
      for(let i=0;i<20;i++){
        const spiral=(x:number):V=>[.058*x*Math.cos(x*.62),1.34+.058*x*Math.sin(x*.62),0];
        spike(gold,spiral(i),spiral(i+1),.049,.066);
      }
      hoop(aqua,[0,.165,0],1.26,.063,pi/2);break;
    case 'cay_tre_tram_dot':
      for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
        const x=i*.437,y=j*.617;
        spike(j%2?leaf:'#a2e944',[x,y,0],[x,y+.606,0],.108,.086);
        spike(gold,[x,y+.534,0],[x,y+.604,0],.122,.122);
      }break;
    case 'coc_kien_troi':
      spike(gold,[0,1.05,0],[0,2.18,0],.611,.268);
      oval(white,[0,.916,0],.154);
      orbit(8,a=>spike(ice,polar(a,1.29,1.971),polar(a,1.29,.13),.037));break;
    case 'nghe_da':
    case 'ho_phap':{
      const temple=id==='ho_phap',color=temple?red:leaf;
      for(const s of [-1,1]){
        spike(color,[s*.862,0,0],[s*.862,2.02,0],.133,.126);
        spike(gold,[s*.872,1.92,0],[s*1.49,2.24,0],.171,.022);
      }
      spike(gold,[-1,1.89,0],[1,1.89,0],.111,.111);
      if(temple)spike(white,[0,.19,0],[0,2.79,0],.146);
      else hoop(aqua,[0,.994,0],.616,.079);
      break;
    }
    case 'ngua_chin_hong_mao':
      orbit(9,a=>blade(t=>polar(a+t,1.25-.43*t,.096+1.452*t),.144,red,pink));break;
    case 'ong_but':
      hoop(gold,[0,1.63,0],.914,.07);
      orbit(8,a=>blade(t=>polar(a,1.321*t,.122+.806*t*t),.25,pink,white));break;
    case 'than_tai':
      oval(gold,[0,.841,0],.878,.245,.511);
      oval(white,[0,.976,0],.322,.263,.234);
      for(const s of [-1,1])spike(gold,[s*.596,.862,0],[s*.922,1.456,0],.302,.106);
      break;
    case 'chu_cuoi':
      spike('#cf8444',[0,.08,0],[0,1.97,0],.213,.111);
      orbit(7,(a,i)=>{line(gold,.035,[0,1.171,0],polar(a,.431,1.761),polar(a,.931,1.839));
        oval(i%2?leaf:aqua,polar(a,.813,1.945),.419,.256,.451);
        spike(leaf,polar(a,.73,1.76),polar(a,.846,.31),.021)});
      break;
    case 'ong_to_ba_nguyet':
      for(const s of [-1,1])line(s<0?red:pink,.065,[0,.331,0],[s*1.183,1.643,0],
        [s*.694,2.049,0],[0,1.652,0]);
      break;
    case 'ca_chep_hoa_rong':
      orbit(8,(a,i)=>oval(i%2?gold:white,polar(a,.681,.44+i*.218),.192,.272,.093,-a,a));
      for(const s of [-1,1])spike(gold,[s*.118,1.96,0],[s*.441,2.571,0],.088);break;
    case 'chim_than_an_khe':
      orbit(5,a=>spike(gold,[0,1.542,0],[1.132*Math.sin(a),1.542+1.132*Math.cos(a),0],.324));
      hoop(leaf,[0,.23,0],1.236,.048,pi/2);break;
    case 'ma_da':
      orbit(5,(a,i)=>line(i%2?ice:blue,.061,polar(a,1.677,.069),polar(a+.666,1.211,.831),polar(a+1,.416,1.385),polar(a+1.32,.237,.977)));break;
    case 'ga_chin_cua':
      orbit(9,a=>blade(t=>polar(a+.91*t,.774+.877*t,.283+.627*t),.111,red,white));break;
    case 'chuc_nu':
      for(let i=-2;i<=2;i++)line(i%2?pink:ice,.051,[-1.75,.12,i*.22],[-.85,1.34,i*.22],[0,1.58,i*.22],[.85,1.34,i*.22],[1.75,.12,i*.22]);
      for(let i=-4;i<=4;i++)spike(gold,[i*.38,1.62-.066*i*i,-.6],[i*.38,1.62-.066*i*i,.6],.022,.022);break;
    case 'phap_van':
      orbit(8,(a,i)=>{oval(i%2?ice:aqua,polar(a,.882,2.317),.532,.209,.431);
        spike(blue,polar(a,1.11,2.179),polar(a,1.067,.177),.045)});break;
    case 'phap_loi':
      for(const s of [-1,0,1])line(s?'#9554f8':white,s?.061:.095,[s*.683,3.529,0],[s*.812-.376,2.115,0],[s*.744+.203,2.016,0],[s*.496,.147,0]);
      break;
    case 'trau_vang_ho_tay':
      for(const s of [-1,1])line(gold,.121,[0,.677,0],[s*1.137,.966,0],[s*1.331,1.591,0],[s*.997,2.079,0]);
      hoop(ice,[0,.233,0],1.64,.063,pi/2);break;
    case 'hon_truong_ba':
      for(let i=-2;i<=2;i++){
        spike(aqua,[i*.49,.279,-1],[i*.49,.279,1],.02,.02);
        spike(aqua,[-1,.279,i*.49],[1,.279,i*.49],.02,.02);
      }
      for(const s of [-1,1])oval(s<0?white:red,[.53*s,.693,-.46*s],.347,.172,.347);break;
    case 'bach_ke_tinh':
      for(let i=0;i<3;i++)hoop(i===1?red:white,[0,1.112,i*.353],.444+i*.342,.058);
      orbit(7,a=>spike(gold,polar(a,.761,.133),polar(a,1.527,.621),.082));break;
    case 'chim_lac':
      hoop(gold,[0,.239,0],1.417,.065,pi/2);
      orbit(12,a=>spike(gold,[0,.238,0],polar(a,1.12,.239),.172));
      orbit(8,a=>blade(t=>polar(a+.32*t,1.711-t*.68,2.953-2.625*t),.12,white,'#da7127'));break;
    case 'diem_vuong':
      for(const s of [-1,1]){
        for(let i=0;i<6;i++)spike(i===3?red:gold,[s*.119,.583+i*.234,.072],[s*.912,.777+i*.234,0],.031,.031);
        spike(gold,[s*1,.41,0],[s*1,2.118,0],.069,.069);
      }
      line(red,.092,[-.539,1.713,.161],[0,.882,.229],[1.16,2.519,.232]);break;
    case 'ky_lan':
      spike(gold,[0,.466,0],[0,2.794,0],.206);
      orbit(6,a=>blade(t=>polar(a+.6*t,1.414*t,.252+1.723*t),.168,leaf,white));
      break;
    case 'than_tru_troi':
      spike('#467476',[0,.094,0],[0,3.01,0],.526,.423);
      for(const y of [.188,.487,2.521,2.912])hoop(gold,[0,y,0],.526,.082,pi/2);
      orbit(6,a=>spike(gold,polar(a,.58,.25),polar(a,.47,2.854),.023,.023));break;
    case 'long_vuong':
    case 'lac_long_quan':
      dragon();
      break;
    case 'tam':
    case 'tinh_ve':
    case 'mau_thuong_thien':
      bird(id !== 'tam');
      if (id === 'mau_thuong_thien') {
        hoop(gold, [0, 2, -0.82], 0.86, 0.049);
        orbit(24, (a) =>
          spike(
            white,
            [0.91 * Math.cos(a), 2 + 0.91 * Math.sin(a), -0.82],
            [1.234 * Math.cos(a), 2 + 1.234 * Math.sin(a), -0.82],
            0.047,
          ),
        );
      }
      if (id === 'tinh_ve') oval('#ffa42a', [0, 1.855, -0.01], 0.2);
      break;
    case 'ho_tinh':
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.342;
        delay = Math.abs(i) * 0.036;
        const tip: V = [1.69 * Math.sin(a), 0.95 + 1.81 * Math.cos(a), -0.42];
        line(
          i % 2 ? pink : '#b556ff',
          0.076,
          [0, 0.18, -0.75],
          [1.24 * Math.sin(a), 0.42 + 1.54 * Math.cos(a), -0.86],
          tip,
        );
        oval(white, tip, 0.078, 0.179, 0.09, -a);
        hoop(pink, tip, 0.218, 0.016);
      }
      break;
    case 'thanh_giong':
      for (let j = -3; j <= 3; j++) {
        delay = Math.abs(j) * 0.035;
        const reach = 2.96 - 0.34 * Math.abs(j) + 0.21 * Math.sin(j * 7);
        const stem = (u: number): V => [j * (0.185 + 0.35 * u), 0.09 + reach * u, -0.89 + 0.069 * j * j];
        for (let k = 0; k < 5; k++) {
          const bottom = stem(k / 5),
            top = stem((k + 1) / 5),
            thick = 0.074 - k * 0.01;
          spike(k < 2 ? '#952915' : '#f26b11', bottom, top, thick, thick - 0.009);
          spike(gold, bottom, stem(k / 5 + 0.017), thick + 0.014, thick + 0.006);
          if (k < 2) continue;
          for (const side of [-1, 1]) {
            const [x, y, z] = bottom;
            blade(
              (t) => [
                x + side * t * (0.29 + 0.13 * Math.sin(j + k)) + 0.12 * t * t * Math.sign(j),
                y + 0.28 * t + 0.11 * Math.sin(pi * t),
                z + 0.1 * t,
              ],
              0.046,
              k % 2 ? red : '#ff8916',
              '#ffdf57',
            );
          }
        }
      }
      break;
    case 'son_tinh':
      // Staggered karst cliffs with broken ledges and exposed golden veins.
      orbit(17, (angle, i) => {
        const a = angle + 0.1 * Math.sin(i * 13),
          distance = 1.42 + 0.24 * Math.sin(i * 8);
        const h = (1.18 - 0.85 * Math.cos(a)) * (0.65 + 0.43 * Math.sin(i * 4.9) ** 2);
        const sides = board ? 6 : 9;
        const origin = xyz.length / 3;
        for (let k = 0; k <= 6; k++) {
          for (let j = 0; j < sides; j++) {
            const theta = (j * tau) / sides;
            const u = [0, 0.31, 0.36, 0.64, 0.68, 0.94, 1][k];
            const r =
              [0.48, 0.4, 0.33, 0.29, 0.24, 0.19, 0.046][k] * (0.85 + 0.23 * Math.sin(4 * j + i * 8 + k));
            const y = 0.025 + h * u * (0.95 + 0.076 * Math.cos(j * 3 + i));
            const [x, , z] = polar(a, distance + 0.18 * u, 0);
            xyz.push(x + r * Math.sin(theta), y, z + r * Math.cos(theta));
            const vein = (i + 3 * j) % 7 === 0 && k % 2 === 1;
            c.set(
              vein
                ? '#ffbb42'
                : k === 6
                  ? '#ceef97'
                  : k === 5
                    ? '#69b376'
                    : k === 3
                      ? '#547466'
                      : '#234747',
            );
            c.multiplyScalar(0.48 + 0.55 * u + 0.19 * Math.sin(7 * i + j * 4));
            colors.push(c.r, c.g, c.b);
            times.push(0.035 * (i % 5));
            if (k) {
              const m = origin + k * sides + j,
                n = origin + k * sides + ((j + 1) % sides);
              index.push(m - sides, n - sides, m, m, n - sides, n);
            }
          }
        }
      });
      break;
    case 'thuy_tinh':
      // Curled wave sheets, with fine broken foam at their leading edges.
      orbit(7, (a, i) => {
        const cols = board ? 12 : 22,
          rows = board ? 10 : 15,
          origin = xyz.length / 3;
        for (let k = 0; k <= rows; k++)
          for (let j = 0; j <= cols; j++) {
            const u = k / rows,
              v = j / cols;
            const theta = a + v * 1.12 + 0.72 * u;
            const crest =
              0.46 + 0.54 * Math.sin(pi * v) + 0.065 * Math.sin(27 * v + i) + 0.037 * Math.cos(57 * v - i);
            const height = (1.31 - 0.82 * Math.cos(theta)) * (0.36 + 0.64 * crest);
            const radius =
              0.84 +
              0.77 * Math.sin(u * 2.51) +
              0.09 * Math.cos(theta * 6) +
              0.055 * Math.sin(24 * v + u * 9) -
              0.23 * u ** 6;
            xyz.push(...polar(theta, radius, 0.045 + height * Math.sin(u * 1.85)));
            const foam = k === rows || (k === rows - 1 && j % 4 !== 0);
            c.set(foam ? '#d9ffff' : k === rows - 1 ? '#59dfff' : k % 4 === 0 ? '#007cbe' : '#00478a');
            if (!foam) c.lerp(new T.Color('#0fe4de'), u * u * 0.84);
            colors.push(c.r, c.g, c.b);
            times.push(0.015 * i);
            const m = origin + k * (cols + 1) + j;
            if (k && j) index.push(m - cols - 2, m - cols - 1, m, m, m - 1, m - cols - 2);
          }
        for (let k = 0; k < 6; k++) {
          const theta = a + 0.8 + k * 0.16;
          oval(
            ice,
            polar(
              theta,
              1.1 + 0.17 * Math.sin(k * 8),
              (0.98 - 0.59 * Math.cos(theta)) * (1 + 0.27 * Math.sin(k * 6 + i)),
            ),
            0.024,
            0.052,
            0.024,
          );
        }
      });
      break;
    case 'thuong_luong':
    case 'ha_ba':
      orbit(id === 'ha_ba' ? 4 : 7, (a, i) => {
        const h = 1.56 * (0.77 + 0.226 * Math.cos(a + pi));
        line(
          i % 2 ? blue : aqua,
          0.135,
          polar(a, 0.75, 0.08),
          polar(a + 0.29, 1.577, h * 0.41),
          polar(a + 0.6, 1.35, h * 0.944),
          polar(a + 0.79, 1.17, h),
        );
        for (let j = 0; j < 3; j++)
          oval(ice, polar(a + 0.74 + 0.083 * j, 1.13, h - 0.11 * j), 0.102 - 0.019 * j);
      });
      break;
    case 'lieu_hanh':
      flower(12);
      hoop(pink, [0, 1.91, -0.91], 0.867, 0.02);
      break;
    case 'an_duong_vuong':
      arrows(11);
      break;
    case 'cao_lo':
      arrows(3);
      hoop(gold, [0, 1.13, -0.39], 0.82, 0.055);
      break;
    case 'mau_thuong_ngan':
      orbit(7, (a, i) => {
        const h = 1.08 - 0.78 * Math.cos(a) + 0.14 * Math.sin(i * 5);
        const root = polar(a, 1.57, 0.04),
          bend = polar(a + 0.14, 1.59, h * 0.57),
          top = polar(a - 0.04, 1.63, h);
        spike('#51351a', root, bend, 0.097, 0.062);
        spike('#8f8730', bend, top, 0.065, 0.024);
        for (const side of [-1, 1]) {
          const start = side < 0 ? bend : top;
          const branch = polar(a + 0.23 * side, 1.61, start[1] + 0.27);
          spike('#dabb44', start, branch, 0.035, 0.012);
          for (let l = 0; l < 6; l++) {
            const theta = l * 2.4 + i;
            const [x, y, z] = branch;
            blade(
              (t) => [
                x + 0.46 * t * Math.sin(theta),
                y + t * (0.12 + 0.27 * Math.cos(theta)) + 0.19 * Math.sin(t * pi),
                z + 0.29 * t * Math.cos(theta),
              ],
              0.087,
              l % 2 ? '#0c6036' : '#388629',
              l % 3 ? '#9cea38' : '#ffdb48',
            );
          }
        }
      });
      break;
    case 'ca_ong':
      for (const s of [-1, 1]) {
        oval(blue, [s * 0.57, 2.12, -0.521], 0.804, 0.228, 0.216, s * 0.44);
        line(ice, 0.031, [0, 1.878, -0.51], [s * 0.563, 2.32, -0.481], [s * 1.35, 2.439, -0.514]);
      }
      line(blue, 0.181, [0, 0.26, -1.28], [0, 1.116, -0.85], [0, 1.99, -0.56]);
      break;
    case 'kim_quy':
      orbit(6, (a) => {
        const v = polar(a, 1.02, 0.72);
        spike(gold, v, [v[0], 1.49, v[2]], 0.145);
        hoop(aqua, v, 0.289, 0.045);
      });
      break;
    case 'thach_sanh':
    case 'chan_tinh':
      for (let j = -1; j <= 1; j++) {
        delay = (j + 1) * 0.052;
        line(
          id === 'chan_tinh' ? red : gold,
          0.045,
          [-1.42, 0.35 + j * 0.25, 0.34],
          [-0.45, 1.156 + j * 0.25, 1.051],
          [1.56, 1.712 + j * 0.25, 0.59],
        );
      }
      if (id === 'chan_tinh')
        for (const s of [-1, 1]) spike(white, [s * 0.74, 1.32, -0.61], [s * 1.43, 2.62, -0.83], 0.213);
      break;
    case 'tao_quan':
      for (let j = -1; j <= 1; j++) {
        oval(red, [j * 0.616, 0.41, 0.59], 0.34, 0.29, 0.34);
        spike(gold, [j * 0.616, 0.59, 0.59], [j * 0.682, 1.31, 0.59], 0.219);
      }
      break;
    case 'tho_dia':
      orbit(7, (a) => hoop(gold, polar(a, 1.29, 0.921 + 0.34 * Math.cos(a)), 0.201, 0.059));
      break;
    case 'da_trang':
      orbit(15, (a, i) =>
        oval(i % 2 ? gold : '#cd815a', polar(a, 1.45, 0.22 + 0.014 * i * i), 0.091 + 0.068 * Math.cos(a)),
      );
      break;
    case 'ngu_tinh':
      orbit(12, (a) => spike(white, polar(a, 1.25, 0.26), polar(a, 0.891, 1.234), 0.155));
      break;
    case 'au_co':
      orbit(9, (a) => oval(white, polar(a, 1.44, 0.59 + 0.23 * Math.sin(3 * a)), 0.145, 0.219, 0.145));
      hoop(gold, [0, 0.46, 0], 1.49, 0.032, pi / 2);
      break;
    case 'mai_an_tiem':
      for (const s of [-1, 1]) {
        oval('#158542', [s * 0.81, 1.37, 0.161], 0.42, 0.48, 0.398);
        oval('#ff2346', [s * 0.807, 1.37, 0.313], 0.38, 0.421, 0.357);
        for (let j = -1; j <= 1; j++)
          oval(
            '#260e26',
            [s * 0.81 + j * 0.13, 1.34 + 0.133 * j * j, 0.662 - 0.037 * j * j],
            0.025,
            0.061,
            0.028,
          );
      }
      break;
    case 'my_chau':
    case 'dai_bang':
      orbit(9, (a, j) => {
        const b = polar(a, 1.27, 0.51 + 0.223 * j);
        oval(white, b, 0.093, 0.381, 0.045, a * 0.51);
        line(gold, 0.012, [b[0] - 0.421 * Math.sin(a * 0.51), b[1] + 0.421 * Math.cos(a * 0.51), b[2]], b, [
          b[0] + 0.481 * Math.sin(a * 0.51),
          b[1] - 0.481 * Math.cos(a * 0.51),
          b[2],
        ]);
      });
      break;
    case 'trong_thuy':
      spike(ice, [0, 2.714, 0.62], [0, 0.22, 0.62], 0.139);
      spike(gold, [-0.57, 2.121, 0.62], [0.57, 2.121, 0.62], 0.053, 0.053);
      break;
    case 'chu_dong_tu':
      flower(7);
      orbit(6, (a) => oval(leaf, polar(a, 1.38, 0.17), 0.35, 0.04, 0.27));
      break;
    case 'tien_dung':
      for (const side of [-1, 1]) {
        const silk = (t: number): V => [
          side * (1.35 * Math.sin(pi * t) + 0.17 * Math.sin(3 * pi * t)),
          0.08 + 2.43 * t,
          0.87 - 1.58 * t + 0.38 * Math.sin(2 * pi * t),
        ];
        blade(silk, 0.119, '#852bd6', '#ff89af', board ? 18 : 32);
        line(gold, 0.016, ...Array.from({ length: 9 }, (_, i) => silk(i / 8)));
      }
      break;
    case 'mau_thoai':
      for (let j = 0; j < 3; j++)
        hoop(j === 1 ? ice : aqua, [0, 1.24, -0.726 + j * 0.23], 1.24 - j * 0.126, 0.039);
      break;
  }
  const g = new T.BufferGeometry();
  for (const [name, array, k] of [
    ['position', xyz, 3],
    ['color', colors, 3],
    ['delay', times, 1],
  ] as const)
    g.setAttribute(name, new T.Float32BufferAttribute(array, k));
  g.setIndex(index);
  g.computeVertexNormals();
  cache.set(key, g);
  return g;
}
export function visionMaterial(id: HeroId) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: ['thuy_tinh', 'thanh_giong', 'mau_thuong_ngan', 'tien_dung'].includes(id)
      ? T.DoubleSide
      : T.FrontSide,
    forceSinglePass: true,
    uniforms: {
      phase: { value: 0 },
      motion: {
        value:
          id === 'long_vuong' || id === 'lac_long_quan'
            ? 1
            : ['tam', 'tinh_ve', 'mau_thuong_thien', 'ca_ong'].includes(id)
              ? 2
              : id === 'an_duong_vuong' || id === 'cao_lo'
                ? 3
                : id === 'son_tinh' || id==='than_tru_troi' || id==='cay_tre_tram_dot'
                  ? 5
                  : id === 'thuy_tinh'
                    ? 6
                    : id === 'trong_thuy'
                      ? 4
                      : 0,
      },
    },
    vertexShader: `
 attribute vec3 color;attribute float delay;uniform float phase,motion;
 varying vec3 pigment,n;varying float life,highlight;
 void main(){
 vec3 p=position;
 float t=max(phase-delay,0.);
 life=smoothstep(0.,.09,t)*(1.-smoothstep(.58,1.,phase));
 float rise=smoothstep(.0,.25,phase);
 if(motion==1.){
   p.y+=.064*sin(11.*phase+delay*24.)+.11*(1.-smoothstep(.22,.38,phase));
   p.x+=.12*sin(8.*phase+delay*17.);
   p.z+=.33*sin(phase*4.)*delay;
 }else if(motion==5.){
   float lift=smoothstep(.29+delay,.48+delay,phase);
   p.y*=.04+lift+.089*sin(lift*3.14159);
 }else if(motion==6.){
   p.y*=.18+.82*smoothstep(.19+delay,.48+delay,phase);
   p.y+=.07*sin(p.x*6.+p.z*4.-phase*16.);
   p.xz*=1.+.08*sin(phase*12.+p.y*3.);
   life*=.67;
 }else if(motion==2.){
   p.y+=.256*sin(phase*13.)*abs(p.x)+.16*sin(phase*5.);
 }else if(motion==3.){
   p.z+=2.48*(phase-.34);
 }else if(motion==4.){
   p.y+=2.4*(1.-smoothstep(.12,.34,phase));
 }else{
   p.y+=.086*sin(phase*12.+p.x*2.);
 }
 p.y*=.18+.82*rise;
 p.xz*=.78+.22*rise;
 highlight=pow(max(0.,1.-abs(phase-.34-delay*.24)*6.),3.);
 pigment=color;n=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `
 varying vec3 pigment,n;varying float life,highlight;
 void main(){
 if(life<.02)discard;
 vec3 N=normalize(n);
 float rim=pow(1.-abs(N.z),2.);
 vec3 shade=pigment*(.65+.6*max(0.,dot(N,normalize(vec3(.25,.7,.54)))))+(.28+highlight*.47)*rim*sqrt(pigment)+.16*highlight*sqrt(pigment);
 gl_FragColor=vec4(shade,.92*life);
 #include <colorspace_fragment>
 }`,
  });
}
