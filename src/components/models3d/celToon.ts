import * as T from 'three';

// Cel-toon-3d (MIT, github.com/Jasbenben/cel-toon-3d): 3 dải sáng cứng,
// bóng sơn tím lạnh, rim light bước cứng, viền mực hull.
// Dùng chung cho Đại Bàng tinh anh (Legends) và linh thú avatar (Nghe).
export const celVertex = `
#ifdef USE_VERTEX_COLOR
attribute vec3 color;
varying vec3 pigment;
#endif
varying vec3 nrm;
varying vec3 viewDir;
void main(){
#ifdef USE_VERTEX_COLOR
  pigment = color;
#endif
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  nrm = normalMatrix * normal;
  viewDir = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
export const celFragment = `
uniform vec3 tint;
#ifdef USE_VERTEX_COLOR
varying vec3 pigment;
#else
uniform vec3 pigmentColor;
#endif
varying vec3 nrm;
varying vec3 viewDir;
void main(){
  vec3 N = normalize(nrm);
  vec3 V = normalize(viewDir);
#ifdef USE_VERTEX_COLOR
  vec3 base = pigment * tint;
#else
  vec3 base = pigmentColor * tint;
#endif
  float d = dot(N, normalize(vec3(-0.45, 0.75, 0.6))) * 0.5 + 0.5;
  // 3 dải cứng theo gradient [92,168,255] của cel-toon-3d
  float band = d < 0.38 ? 0.36 : d < 0.68 ? 0.66 : 1.0;
  vec3 lit = base * band * 1.18;
  // Bóng sơn màu lạnh (tím hoàng hôn #6a5aa0), không xám, cạnh cứng
  vec3 painted = base * vec3(0.42, 0.35, 0.63) * 1.7;
  vec3 col = mix(painted, lit, step(0.38, d) * 0.45 + step(0.68, d) * 0.55);
  col = mix(col, lit, step(0.68, d));
  // Rim light bước cứng, ấm màu hoàng hôn sân đình
  float rim = step(0.66, 1.0 - abs(dot(N, V)));
  col += rim * vec3(1.0, 0.78, 0.5) * 0.28 * step(0.0, N.y + 0.35);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
// Viền mực hull: đẩy đỉnh theo normal. Part nhọn (sừng/mỏ/tai) dùng width nhỏ
// để không phình thành mảng đen như lỗi mỏ Đại Bàng.
export const inkVertex = `
uniform float uWidth;
void main(){
  vec3 p = position + normal * uWidth;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
export const inkFragment = `
void main(){
  gl_FragColor = vec4(vec3(0.09, 0.06, 0.1), 1.0);
  #include <colorspace_fragment>
}`;

/** Cel material cho geometry có vertex colors (thân/đầu/đuôi/chân linh thú, Đại Bàng). */
export function celVertexColorMaterial(tint = 'white') {
  return new T.ShaderMaterial({
    vertexShader: celVertex,
    fragmentShader: celFragment,
    defines: { USE_VERTEX_COLOR: 1 },
    uniforms: { tint: { value: new T.Color(tint) } },
  });
}
/** Cel material màu đơn cho part tiến hóa (sừng/giáp/cánh/vương miện/ngọc). */
export function celColorMaterial(color: string) {
  return new T.ShaderMaterial({
    vertexShader: celVertex,
    fragmentShader: celFragment,
    uniforms: {
      tint: { value: new T.Color('white') },
      pigmentColor: { value: new T.Color(color) },
    },
  });
}
export function inkMaterial(width: number) {
  return new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: inkVertex,
    fragmentShader: inkFragment,
    uniforms: { uWidth: { value: width } },
  });
}
