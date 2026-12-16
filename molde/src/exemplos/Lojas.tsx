import React, { useMemo } from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { Ambiente, bloco } from './Celular';
import { C, MONO, MARCA, PESADA, LEVE, mola } from '../tema';
import { Digita, Grade, Letras, Mascara } from '../ui';

// Vetores oficiais (public/lojas/appstore-icon.svg e play-logo.svg), modelados em 3D.
const A_DA_APP_STORE =
  'M396.6,183.8l16.2-28c10-17.5,32.3-23.4,49.8-13.4s23.4,32.3,13.4,49.8L319.9,462.4h112.9c36.6,0,57.1,43,41.2,72.8H143c-20.2,0-36.4-16.2-36.4-36.4c0-20.2,16.2-36.4,36.4-36.4h92.8l118.8-205.9l-37.1-64.4c-10-17.5-4.1-39.6,13.4-49.8c17.5-10,39.6-4.1,49.8,13.4L396.6,183.8L396.6,183.8z M256.2,572.7l-35,60.7c-10,17.5-32.3,23.4-49.8,13.4S148,614.5,158,597l26-45C213.4,542.9,237.3,549.9,256.2,572.7L256.2,572.7z M557.6,462.6h94.7c20.2,0,36.4,16.2,36.4,36.4c0,20.2-16.2,36.4-36.4,36.4h-52.6l35.5,61.6c10,17.5,4.1,39.6-13.4,49.8c-17.5,10-39.6,4.1-49.8-13.4c-59.8-103.7-104.7-181.3-134.5-233c-30.5-52.6-8.7-105.4,12.8-123.3C474.2,318.1,509.9,380,557.6,462.6L557.6,462.6z';
const PLAY: [string, string][] = [
  ['M13.54 15.28.12 29.34a3.66 3.66 0 0 0 5.33 2.16l15.1-8.6Z', '#EA4335'],
  ['m27.11 12.89-6.53-3.74-7.35 6.45 7.38 7.28 6.48-3.7a3.54 3.54 0 0 0 1.5-4.79 3.62 3.62 0 0 0-1.5-1.5z', '#FBBC04'],
  ['M.12 2.66a3.57 3.57 0 0 0-.12.92v24.84a3.57 3.57 0 0 0 .12.92L14 15.64Z', '#4285F4'],
  ['m13.64 16 6.94-6.85L5.5.51A3.73 3.73 0 0 0 3.63 0 3.64 3.64 0 0 0 .12 2.65Z', '#34A853'],
];

/** Caminho SVG → peça extrudada, centrada em (cx, cy) do SVG, com o eixo y para cima. */
function extrudar(d: string, escala: number, cx: number, cy: number, prof: number, chanfro: number) {
  const dados = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const formas = dados.paths.flatMap((p) => SVGLoader.createShapes(p));
  const g = new THREE.ExtrudeGeometry(formas, { depth: prof / escala, bevelEnabled: true, bevelThickness: chanfro / escala, bevelSize: chanfro / escala, bevelSegments: 6, curveSegments: 40 });
  g.translate(-cx, -cy, 0);
  g.scale(escala, -escala, -escala); // SVG tem y para baixo; inverter y e z juntos mantém as faces para fora
  g.translate(0, 0, prof + chanfro); // de 0 até a frente
  g.computeVertexNormals();
  return g;
}

const IconeAppStore: React.FC = () => {
  const { corpo, a } = useMemo(() => {
    const b = bloco(2.0, 2.0, 0.404, 0.22, 0.08); // raio 161,6/800 do ícone oficial
    // degradê oficial: #18BFFB no topo, #2072F3 embaixo
    const pos = b.g.attributes.position;
    const cores = new Float32Array(pos.count * 3);
    const topo = new THREE.Color('#18BFFB'), base = new THREE.Color('#2072F3'), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      c.copy(base).lerp(topo, THREE.MathUtils.clamp((pos.getY(i) + 1.08) / 2.16, 0, 1));
      cores.set([c.r, c.g, c.b], i * 3);
    }
    b.g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    return { corpo: b, a: extrudar(A_DA_APP_STORE, 2.0 / 800, 400, 400, 0.05, 0.012) };
  }, []);
  return (
    <group>
      <mesh geometry={corpo.g}>
        <meshPhysicalMaterial vertexColors roughness={0.35} clearcoat={0.8} clearcoatRoughness={0.12} envMapIntensity={0.18} />
      </mesh>
      <mesh geometry={a} position={[0, 0, corpo.frente]}>
        <meshPhysicalMaterial color="#ffffff" roughness={0.3} clearcoat={0.6} envMapIntensity={0.35} />
      </mesh>
    </group>
  );
};

const IconeGooglePlay: React.FC = () => {
  const pecas = useMemo(() => PLAY.map(([d, cor]) => ({ g: extrudar(d, 2.1 / 32, 14.5, 16, 0.3, 0.025), cor })), []);
  return (
    <group position={[0.05, 0, -0.18]}>
      {pecas.map((p, i) => (
        <mesh key={i} geometry={p.g}>
          <meshPhysicalMaterial color={p.cor} roughness={0.35} clearcoat={0.8} clearcoatRoughness={0.12} envMapIntensity={0.18} />
        </mesh>
      ))}
    </group>
  );
};

const Giro: React.FC<{ f: number; de: number; x: number; children: React.ReactNode }> = ({ f, de, x, children }) => {
  const s = mola(f, de, 12, 0.9);
  const t = f / 30;
  return (
    <group position={[x, 0.55 + 0.08 * Math.sin(t * 1.5 + x), interpolate(s, [0, 1], [-4, 0])]} rotation={[0.12 * Math.sin(t + x), (1 - s) * Math.PI * 1.5 + 0.25 * Math.sin(t * 0.9 + x) - x * 0.12, 0]} scale={Math.max(0.001, s)}>
      {children}
    </group>
  );
};

export const Lojas: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const selo = (d: number): React.CSSProperties => {
    const p = mola(f, d, 14);
    return { transform: `translateY(${(1 - p) * 160}px)`, opacity: Math.min(1, p * 2), filter: `blur(${(1 - Math.min(1, p)) * 10}px)` };
  };
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 48%, #10285A 0%, ${C.marinho} 42%, ${C.noite} 100%)` }}>
      <Grade />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 230 }}>
        <Mascara f={f} de={0}><div style={{ ...LEVE, fontSize: 120, color: C.branco }}>Baixe</div></Mascara>
        <Letras texto="GRÁTIS" f={f} de={4} style={{ ...PESADA, fontSize: 230, color: C.azul, marginTop: 6, textShadow: '0 0 60px rgba(22,109,248,0.45)' }} />
      </AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 0, 19] }} gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}>
        <Ambiente />
        <directionalLight position={[3, 6, 8]} intensity={1.3} />
        <pointLight position={[0, -3, 5]} intensity={6} color={C.azulClaro} />
        <Giro f={f} de={10} x={-1.35}><IconeAppStore /></Giro>
        <Giro f={f} de={16} x={1.35}><IconeGooglePlay /></Giro>
      </ThreeCanvas>
      <AbsoluteFill style={{ alignItems: 'center', top: 1270, gap: 30 }}>
        <Img src={staticFile('lojas/apple-badge.svg')} style={{ width: 540, ...selo(22) }} />
        <Img src={staticFile('lojas/play-badge.png')} style={{ width: 624, margin: '-26px 0', ...selo(27) }} />
        <div style={{ ...MONO, fontSize: 28, color: 'rgba(255,255,255,0.85)', marginTop: 20 }}>
          <Digita texto={`procure por “${MARCA.nome || "nosso app"}”`} f={f} de={32} vel={1.6} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
