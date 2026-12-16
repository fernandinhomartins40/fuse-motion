// Prévia ao vivo no Fuseco Motion: o Player do Remotion com o vídeo deste projeto. O Vite recarrega a cada arquivo salvo.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { Video, TOTAL } from './src/Video';
import { FPS } from './src/tema';

createRoot(document.getElementById('raiz')!).render(
  <Player component={Video} durationInFrames={TOTAL} fps={FPS} compositionWidth={1080} compositionHeight={1920}
    style={{ width: '100%', height: '100%' }} controls autoPlay loop
    initialFrame={Number(new URLSearchParams(location.search).get('q')) || 0} />,
);
