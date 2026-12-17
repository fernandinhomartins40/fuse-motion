import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { C, IMAGENS, MONO, PESADA, SIGLA, mola } from '../tema';
import { svgIcone } from '../ui';

const lim = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export function retangulo(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Plano de cantos arredondados com UV de 0 a 1 (para a captura da tela). */
function placa(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(retangulo(w, h, r), 24);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return g;
}

/** Bloco arredondado de verdade: cantos grandes na frente e borda chanfrada. */
export function bloco(w: number, h: number, r: number, prof: number, chanfro: number) {
  const g = new THREE.ExtrudeGeometry(retangulo(w, h, r), { depth: prof, bevelEnabled: true, bevelThickness: chanfro, bevelSize: chanfro, bevelSegments: 8, curveSegments: 32 });
  g.center();
  g.computeBoundingBox();
  return { g, frente: g.boundingBox!.max.z };
}

export const Ambiente: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  return null;
};

// As imagens do dono, repetidas até dar quatro; sem nenhuma, as telas de exemplo.
const TELAS = [0, 1, 2, 3].map((i) => (IMAGENS.length ? IMAGENS[i % IMAGENS.length] : `exemplo/tela-${i + 1}.png`));
export const TROCAS = [0, 70, 115, 160]; // quadro em que cada tela entra
export const NOMES = ['Início', 'Pedidos', 'Agenda', 'Perfil'];

const Aparelho: React.FC<{ f: number; tex: Record<string, THREE.Texture> }> = ({ f, tex }) => {
  const corpo = useMemo(() => bloco(2.62, 4.72, 0.42, 0.16, 0.07), []);
  const moldura = useMemo(() => placa(2.66, 4.76, 0.38), []);
  const tela = useMemo(() => placa(2.52, 4.48, 0.3), []);
  const ilha = useMemo(() => placa(0.62, 0.17, 0.085), []);
  const texturas = TELAS.map((t) => tex[t]);
  const opac = (i: number) => (i === 0 ? 1 : interpolate(f, [TROCAS[i], TROCAS[i] + 8], [0, 1], lim));
  return (
    <group>
      <mesh geometry={corpo.g}>
        <meshPhysicalMaterial color="#1E2A44" metalness={0.85} roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.15} />
      </mesh>
      <mesh geometry={moldura} position={[0, 0, corpo.frente + 0.002]}>
        <meshBasicMaterial color="#000" />
      </mesh>
      {texturas.map((t, i) => (
        <mesh key={i} geometry={tela} position={[0, 0, corpo.frente + 0.004 + i * 0.001]}>
          <meshBasicMaterial map={t} transparent opacity={opac(i)} toneMapped={false} />
        </mesh>
      ))}
      <mesh geometry={ilha} position={[0, 2.08, corpo.frente + 0.01]}>
        <meshBasicMaterial color="#000" />
      </mesh>
    </group>
  );
};

const ICONES3D: { nome: string; pos: [number, number, number] }[] = [
  { nome: 'documento', pos: [-1.95, 3.05, 1.3] },
  { nome: 'agenda', pos: [2.0, 2.35, 0.7] },
  { nome: 'check', pos: [-2.15, 0.35, 1.7] },
  { nome: 'sacola', pos: [2.15, -0.55, 1.5] },
  { nome: 'chave', pos: [-1.9, -2.75, 1.0] },
  { nome: 'conversa', pos: [1.95, -3.15, 1.6] },
];

/** Encaixa a imagem na tela sem esticar: corta o que sobra, como object-fit cover. */
function cobrir(t: THREE.Texture, alvo: number) {
  const img = t.image as { width: number; height: number };
  const a = img.width / img.height;
  if (a > alvo) t.repeat.set(alvo / a, 1);
  else t.repeat.set(1, a / alvo);
  t.offset.set((1 - t.repeat.x) / 2, 1 - t.repeat.y);
}

/** Carrega as telas e as faces dos ícones antes de montar a cena (o quadro só sai com tudo carregado). */
function useTexturas(): Record<string, THREE.Texture> | null {
  const [tex, setTex] = useState<Record<string, THREE.Texture> | null>(null);
  const [h] = useState(() => delayRender('texturas do celular'));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const arquivos: [string, string][] = [
      ...TELAS.map((t) => [t, staticFile(t)] as [string, string]),
      ...ICONES3D.map((i) => [i.nome, `data:image/svg+xml;utf8,${encodeURIComponent(svgIcone(i.nome))}`] as [string, string]),
    ];
    Promise.all(
      arquivos.map(([n, url]) => new Promise<[string, THREE.Texture]>((ok, falha) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (TELAS.includes(n)) cobrir(t, 2.52 / 4.48); ok([n, t]); }, undefined, falha))),
    ).then((pares) => { setTex(Object.fromEntries(pares)); continueRender(h); }, (e) => cancelRender(e));
  }, [h]);
  return tex;
}

const Icone3D: React.FC<{ pos: [number, number, number]; i: number; f: number; face: THREE.Texture }> = ({ pos, i, f, face }) => {
  const { g, frente } = useMemo(() => bloco(0.86, 0.86, 0.24, 0.12, 0.08), []);
  const s = mola(f, 38 + i * 6, 11, 0.9);
  const t = f / 30;
  const x = pos[0] * s, y = pos[1] * s + 0.1 * Math.sin(t * 1.4 + i), z = interpolate(s, [0, 1], [-1.5, pos[2]]);
  return (
    <group position={[x, y, z]} rotation={[0.25 * Math.cos(t * 0.9 + i), (1 - s) * 4 + 0.35 * Math.sin(t * 0.8 + i * 1.3) - pos[0] * 0.08, 0.08 * Math.sin(t + i)]} scale={Math.max(0.001, s)}>
      <mesh geometry={g}>
        <meshPhysicalMaterial color="#0A55D6" roughness={0.3} metalness={0.15} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={0.55} />
      </mesh>
      <mesh position={[0, 0, frente + 0.004]}>
        <planeGeometry args={[0.5, 0.5]} />
        <meshBasicMaterial map={face} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Celular: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = f / 30;
  const recuo = mola(f, 0, 20, 1.2); // pullback: começa colado na tela e recua até mostrar tudo
  const z = interpolate(recuo, [0, 1], [11.5, 0]);
  const giroY = interpolate(recuo, [0, 1], [0, -0.32]) + 0.2 * Math.sin(t * 0.7) * recuo;
  const giroX = 0.07 * Math.sin(t * 0.6) * recuo;
  const atual = TROCAS.filter((q) => f >= q).length - 1;
  const chip = mola(f, TROCAS[atual] + 2, 14);
  const tex = useTexturas();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, #12306A 0%, ${C.marinho} 45%, ${C.noite} 100%)` }}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `translateY(${-f * 0.6}px)` }}>
        <div style={{ ...PESADA, fontSize: 820, color: 'transparent', WebkitTextStroke: '3px rgba(91,155,255,0.13)' }}>{SIGLA}</div>
      </AbsoluteFill>
      {tex && <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 0, 19] }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}>
        <Ambiente />
        <directionalLight position={[4, 6, 8]} intensity={1.6} />
        <pointLight position={[-4, -2, 5]} intensity={30} color={C.azulClaro} />
        <group position={[0, -0.1, z]} rotation={[giroX, giroY, 0]}>
          <Aparelho f={f} tex={tex} />
        </group>
        {ICONES3D.map((ic, i) => (
          <Icone3D key={ic.nome} pos={ic.pos} i={i} f={f} face={tex[ic.nome]} />
        ))}
      </ThreeCanvas>}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 190, display: 'flex', justifyContent: 'center', opacity: interpolate(f, [30, 40], [0, 1], lim) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 30px', borderRadius: 40, background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.25)', ...MONO, fontSize: 26, color: C.branco }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.azul, boxShadow: `0 0 10px ${C.azul}` }} />
          <span style={{ display: 'inline-block', transform: `translateY(${(1 - chip) * 20}px)`, opacity: chip }}>tela · {NOMES[atual]}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
