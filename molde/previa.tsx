// Prévia ao vivo no Fusemotion: o Player do Remotion com o vídeo deste projeto. O Vite recarrega a cada arquivo salvo.
// Conversa com a tela do estúdio por postMessage: manda as cenas e o quadro atual, recebe pedidos de pular para um quadro.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import * as V from './src/Video';
import { FPS } from './src/tema';

const avisar = (dado: object) => parent.postMessage({ fusemotion: true, ...dado }, '*');

const Previa: React.FC = () => {
  const ref = React.useRef<PlayerRef>(null);
  const controles = !new URLSearchParams(location.search).has('sem-controles');
  React.useEffect(() => {
    const cenas = 'CENAS' in V ? (V as { CENAS: unknown }).CENAS : [];
    const efeitos = 'EFEITOS' in V ? (V as { EFEITOS: unknown }).EFEITOS : [];
    avisar({ tipo: 'info', total: V.TOTAL, fps: FPS, cenas, efeitos });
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
      if (typeof d?.ir === 'number') p?.seekTo(Math.max(0, Math.min(d.ir, V.TOTAL - 1)));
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
    <Player ref={ref} component={V.Video} durationInFrames={V.TOTAL} fps={FPS} compositionWidth={1080} compositionHeight={1920}
      style={{ width: '100%', height: '100%' }} controls={controles} autoPlay loop numberOfSharedAudioTags={24} acknowledgeRemotionLicense
      initialFrame={Number(new URLSearchParams(location.search).get('q')) || 0} />
  );
};

createRoot(document.getElementById('raiz')!).render(<Previa />);
