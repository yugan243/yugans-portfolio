import * as THREE from 'three'

// Printed card material with a holographic foil layer.
// uHolo: how much foil (front is subtle, back is full foil).
// uTilt: current tilt of the badge, drives where the rainbow bands sit,
//        so the colours slide across the card as it turns.

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D map;
  uniform float uHolo;
  uniform float uBase;
  uniform vec2 uTilt;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;

  vec3 spectrum(float x) {
    return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.0, 0.33, 0.67)));
  }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  void main() {
    vec4 tex = texture2D(map, vUv);
    vec3 col = tex.rgb;

    float tiltAmt = smoothstep(0.08, 0.6, length(uTilt));
    float n = noise(vUv * vec2(3.0, 5.0) + uTilt * 2.0) * 0.6
            + noise(vUv * 9.0 - uTilt * 3.0) * 0.25;

    // diagonal rainbow bands that slide with tilt
    float band = vUv.x * 0.9 + vUv.y * 0.7 + uTilt.x * 1.8 - uTilt.y * 1.2 + n * 0.5;
    vec3 holo = spectrum(band);

    // flowing streak mask, like light catching foil
    float streakPos = fract(band * 0.55 + 0.1);
    float streak = smoothstep(0.45, 0.0, abs(streakPos - 0.5)) ;
    streak = pow(streak, 1.6);

    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);

    float amount = uHolo * (uBase + (1.0 - uBase) * tiltAmt);
    vec3 foil = mix(col, col * 0.55 + holo * 0.75, streak * amount);
    foil += holo * fres * amount * 0.35;
    // bright glint
    foil += vec3(1.0) * pow(streak, 6.0) * amount * 0.35;

    gl_FragColor = vec4(foil, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function createHoloMaterial(map: THREE.Texture, holo: number, base: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: map },
      uHolo: { value: holo },
      uBase: { value: base },
      uTilt: { value: new THREE.Vector2() },
      uTime: { value: 0 },
    },
    vertexShader: vertex,
    fragmentShader: fragment,
    toneMapped: false,
  })
}

/** Plane with rounded corners and 0..1 UVs. */
export function roundedPlane(w: number, h: number, r: number, segments = 10) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  const g = new THREE.ShapeGeometry(s, segments)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h)
  }
  uv.needsUpdate = true
  return g
}
