import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { C, MONO, PESADA, mola } from './tema';
import { Digita, Estrela } from './ui';

// Gotas de vidro líquido: SDF com união suave, marcha de raio, reflexo de estúdio e iridescência em tons de azul.
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FRAG = /* glsl */ `
uniform float uT; uniform float uA; uniform float uE;
varying vec2 vUv;
float smin(float a, float b, float k){ float h = clamp(.5 + .5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
float mapa(vec3 p){
  float d = 1e9;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec3 c = vec3(sin(uT*.55 + fi*1.9)*1.15, cos(uT*.42 + fi*2.4)*2.3, sin(uT*.35 + fi)*.7);
    float r = (.5 + .18*sin(uT*1.1 + fi*3.1)) * uE;
    d = smin(d, length(p - c) - r, .85);
  }
  return d;
}
vec3 normal(vec3 p){ vec2 e = vec2(.002, 0.);
  return normalize(vec3(mapa(p+e.xyy)-mapa(p-e.xyy), mapa(p+e.yxy)-mapa(p-e.yxy), mapa(p+e.yyx)-mapa(p-e.yyx))); }
vec3 estudio(vec3 r){
  vec3 c = mix(vec3(.004,.012,.04), vec3(.086,.427,.973), smoothstep(-.6, 1., r.y));
  c += smoothstep(.82, .97, sin(r.y*5. + r.x*2.2 + 1.))*vec3(.85,.92,1.)*1.2;
  c += smoothstep(.75, 1., r.x)*vec3(.35,.6,1.);
  c += smoothstep(.85, 1., -r.x)*vec3(.9,.95,1.)*.6;
  return c;
}
void main(){
  vec2 uv = (vUv - .5) * vec2(uA, 1.) * 2.;
  vec3 ro = vec3(0., 0., 7.), rd = normalize(vec3(uv * 1.15, -2.));
  float t = 0., menor = 1e9; bool bateu = false;
  for (int i = 0; i < 90; i++) {
    float d = mapa(ro + rd*t); menor = min(menor, d);
    if (d < .001) { bateu = true; break; }
    t += d; if (t > 14.) break;
  }
  if (!bateu) { gl_FragColor = vec4(0.); return; }
  vec3 p = ro + rd*t, n = normal(p), v = -rd;
  float fr = pow(1. - max(dot(n, v), 0.), 2.4);
  vec3 refl = estudio(reflect(rd, n));
  vec3 irid = .5 + .5*cos(6.2831*(fr*1.3 + uT*.08 + vec3(.58, .66, .76)));
  vec3 corpo = mix(vec3(.01,.03,.1), vec3(.086,.427,.973), .3 + .3*n.y);
  vec3 col = corpo*.55 + refl*(.3 + .7*fr) + irid*fr*.55;
  col += pow(max(dot(reflect(rd, n), normalize(vec3(.4,.8,.6))), 0.), 70.) * 1.6;
  gl_FragColor = vec4(pow(col, vec3(.95)), 1.);
}`;

const Gotas: React.FC<{ t: number; entrada: number; aspecto: number }> = ({ t, entrada, aspecto }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: aspecto }, uE: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false }), [aspecto]);
  mat.uniforms.uT.value = t;
  mat.uniforms.uE.value = entrada;
  return (
    <mesh frustumCulled={false} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
};

const LINHAS = [
  { cor: C.branco, contorno: false },
  { cor: 'transparent', contorno: true },
  { cor: C.azul, contorno: false },
  { cor: 'transparent', contorno: true },
  { cor: C.branco, contorno: false },
  { cor: C.azul, contorno: false },
];

export const Liquido: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.noite, overflow: 'hidden' }}>
      {LINHAS.map((l, i) => (
        <div key={i} style={{ position: 'absolute', top: 40 + i * 315, left: 0, display: 'flex', alignItems: 'center', gap: 40, transform: `translateX(${(i % 2 ? -2600 + f * 9 : -400 - f * 9)}px)` }}>
          {Array.from({ length: 5 }, (_, k) => (
            <React.Fragment key={k}>
              <div style={{ ...PESADA, fontSize: 300, color: l.cor, WebkitTextStroke: l.contorno ? '3px #fff' : undefined }}>M2 AUTO CENTER</div>
              <Estrela tam={190} cor={i % 3 === 2 ? C.azul : C.branco} giro={f * 3 * (i % 2 ? -1 : 1)} />
            </React.Fragment>
          ))}
        </div>
      ))}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(2,6,23,0) 30%, rgba(2,6,23,0.75) 100%)' }} />
      <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }}>
        <Gotas t={f / 30 + 3} entrada={mola(f, 0, 12)} aspecto={width / height} />
      </ThreeCanvas>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 200, display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...MONO, fontSize: 26, color: C.branco, padding: '14px 28px', background: 'rgba(2,6,23,0.7)', border: '2px solid rgba(255,255,255,0.3)', borderRadius: 8 }}>
          <Digita texto="sua garagem · em tempo real" f={f} de={14} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
