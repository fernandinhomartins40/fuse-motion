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
const aviso = (texto: string) => <div data-aviso style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#a3a7ad', font: '500 15px Inter, sans-serif', textAlign: 'center', padding: 24, boxSizing: 'border-box' }}>{texto}</div>;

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

/**
 * Onde apareceu cada elemento novo: depois de cada arquivo que a IA salva, compara os textos e as cores visíveis com
 * os de antes e manda as caixas (de 0 a 1 na tela) para o estúdio mover o cursor da IA até lá.
 */
type Caixa = { x: number; y: number; w: number; h: number; texto?: string; cor?: string; imagem?: boolean };
const vistos = new Set<string>();
function procurarNovos() {
  const caixas: Caixa[] = [];
  const W = innerWidth, H = innerHeight;
  for (const el of document.querySelectorAll<HTMLElement>('#raiz *')) {
    const r = el.getBoundingClientRect();
    if (r.width < 6 || r.height < 6 || r.bottom < 0 || r.top > H || el.closest('[data-aviso]')) continue; // aviso nosso não é elemento do vídeo
    const proprio = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent?.trim()).join(' ').trim();
    const estilo = getComputedStyle(el);
    const cor = estilo.backgroundColor !== 'rgba(0, 0, 0, 0)' ? estilo.backgroundColor : estilo.backgroundImage !== 'none' ? estilo.backgroundImage.slice(0, 60) : '';
    const imagem = el instanceof HTMLImageElement || el instanceof HTMLVideoElement;
    const chave = proprio ? `t:${proprio}` : imagem ? `i:${(el as HTMLImageElement).src}` : cor ? `c:${cor}:${Math.round(r.width / 40)}x${Math.round(r.height / 40)}` : '';
    if (!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    caixas.push({ x: r.left / W, y: r.top / H, w: r.width / W, h: r.height / H, texto: proprio || undefined, cor: proprio || imagem ? undefined : estilo.backgroundColor, imagem: imagem || undefined });
  }
  if (caixas.length) avisar({ tipo: 'elementos', caixas: caixas.slice(-6) });
}
// Cena animada: um elemento pode só entrar mais tarde no loop. Confere algumas vezes depois de cada gravação.
const conferir = () => [300, 1200, 2500].forEach((ms) => setTimeout(procurarNovos, ms));
conferir(); // a primeira gravação da cena abre a prévia do zero: o que já está nela também conta
import.meta.hot?.on('vite:afterUpdate', () => conferir());

const raiz = createRoot(document.getElementById('raiz')!);
carregar().then(
  (filme) => raiz.render(<Previa filme={filme} />),
  () => {
    // Arquivo pela metade enquanto a IA escreve: tenta de novo até carregar.
    raiz.render(aviso('A IA está ajustando esta cena…'));
    setTimeout(() => location.reload(), 2500);
  },
);
