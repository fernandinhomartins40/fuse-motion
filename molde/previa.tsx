/// <reference types="vite/client" />
// Prévia ao vivo no Fusemotion: o Player do Remotion com o vídeo inteiro ou, com ?cena=N, só a cena que a IA está criando.
// O Vite recarrega a cada arquivo salvo. Conversa com a tela do estúdio por postMessage: manda as cenas e o quadro atual,
// recebe pedidos de tocar, pausar e pular para um quadro.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import './src/fontes';
import { FPS } from './src/tema';
import { duracao, type Capitulo } from './src/tempos';

interface Filme { video: React.FC; total: number; cenas: unknown[]; efeitos: number[] }
const busca = new URLSearchParams(location.search);
const avisar = (dado: object) => parent.postMessage({ fusemotion: true, ...dado }, '*');
const aviso = (texto: string) => <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#a3a7ad', font: '500 15px Inter, sans-serif', textAlign: 'center', padding: 24, boxSizing: 'border-box' }}>{texto}</div>;

const Previa: React.FC<{ filme: Filme }> = ({ filme: { video, total, cenas, efeitos } }) => {
  const ref = React.useRef<PlayerRef>(null);
  React.useEffect(() => {
    avisar({ tipo: 'info', total, fps: FPS, cenas, efeitos });
    const p = ref.current;
    let ultimo = -1;
    const aoMudar = (e: { detail: { frame: number } }) => {
      if (Math.abs(e.detail.frame - ultimo) >= 2) avisar({ tipo: 'quadro', quadro: (ultimo = e.detail.frame) });
    };
    const aoTocar = () => avisar({ tipo: 'tocando', tocando: true });
    const aoPausar = () => avisar({ tipo: 'tocando', tocando: false });
    p?.addEventListener('frameupdate', aoMudar);
    p?.addEventListener('play', aoTocar);
    p?.addEventListener('pause', aoPausar);
    const aoReceber = (e: MessageEvent) => {
      const d = e.data;
      if (typeof d?.ir === 'number') p?.seekTo(Math.max(0, Math.min(d.ir, total - 1)));
      if (d?.tocar === true) p?.play();
      if (d?.tocar === false) p?.pause();
    };
    addEventListener('message', aoReceber);
    return () => {
      p?.removeEventListener('frameupdate', aoMudar);
      p?.removeEventListener('play', aoTocar);
      p?.removeEventListener('pause', aoPausar);
      removeEventListener('message', aoReceber);
    };
  }, []);
  // Até 24 sons juntos: com o padrão (5) o Player quebra quando efeitos, voz e trilha se sobrepõem.
  return (
    <Player ref={ref} component={video} durationInFrames={total} fps={FPS} compositionWidth={1080} compositionHeight={1920}
      style={{ width: '100%', height: '100%' }} controls={!busca.has('sem-controles')} autoPlay loop numberOfSharedAudioTags={24} acknowledgeRemotionLicense
      errorFallback={() => aviso('A IA está ajustando esta cena…')} initialFrame={Math.min(Number(busca.get('q')) || 0, total - 1)} />
  );
};

const ARQUIVOS = import.meta.glob<Capitulo>('./src/cenas/cena-*.tsx');
async function carregar(): Promise<Filme> {
  const n = Number(busca.get('cena'));
  if (n) {
    const c = await ARQUIVOS[`./src/cenas/cena-${n}.tsx`]();
    return { video: c.default, total: duracao(n - 1, c.minimo), cenas: [], efeitos: [] };
  }
  const v = await import('./src/Video');
  return { video: v.Video, total: v.TOTAL, cenas: v.CENAS, efeitos: v.EFEITOS };
}

const raiz = createRoot(document.getElementById('raiz')!);
carregar().then(
  (filme) => raiz.render(<Previa filme={filme} />),
  () => {
    // Arquivo pela metade enquanto a IA escreve: tenta de novo até carregar.
    raiz.render(aviso('A IA está ajustando esta cena…'));
    setTimeout(() => location.reload(), 2500);
  },
);
