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
    const primeira = !jogador;
    jogador = { p, total };
    if (primeira) void conferir(); // a primeira gravação da cena abre a prévia do zero: o que já está nela também conta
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
 * Com ?montar (o estúdio mostra a IA criando): pausa num quadro em que a cena está montada, esconde cada peça nova e
 * espera o cursor: "escrever" faz a peça surgir (texto letra por letra, o resto pintado), em cinza; "estilo" dá a cor;
 * "animar" volta a tocar. Se o estúdio não mandar nada, tudo aparece sozinho depois de 90 s.
 */
type Caixa = { id: string; x: number; y: number; w: number; h: number; texto?: string; cor?: string; imagem?: boolean };
let jogador: { p: PlayerRef | null; total: number } | undefined;
const montar = busca.has('montar');
// Já montadas nesta geração (g = quando ela começou): se a prévia recarrega inteira, não remonta o que já estava pronto.
const MEMORIA = `fm:${location.pathname}:${busca.get('cena')}:${busca.get('g')}`;
const vistos = new Set<string>(montar ? JSON.parse(sessionStorage.getItem(MEMORIA) ?? '[]') : []);
const lembrar = () => montar && sessionStorage.setItem(MEMORIA, JSON.stringify([...vistos].slice(-300)));
const pecas = new Map<string, HTMLElement>(); // escondidas ou em montagem
let soltar: ReturnType<typeof setTimeout> | undefined;

const css = document.createElement('style');
css.textContent = `[data-fm="oculto"] { visibility: hidden !important; }
[data-fm="cinza"] { visibility: visible !important; filter: grayscale(1) brightness(1.25) !important; }
[data-fm="cor"] { visibility: visible !important; transition: filter 1.1s ease-out; }`;
document.head.append(css);

function soltarTudo() {
  for (const el of pecas.values()) el.removeAttribute('data-fm');
  pecas.clear();
  jogador?.p?.play();
}

const textoDe = (el: Element) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent?.trim()).join(' ').trim();
/** Título animado letra por letra: a peça é a palavra inteira (o elemento que junta as letras), não cada letra. */
function palavraDe(el: HTMLElement): { el: HTMLElement; texto: string } {
  const texto = textoDe(el);
  if (!texto || texto.length > 2) return { el, texto };
  for (let pai = el.parentElement, i = 0; pai && pai.id !== 'raiz' && i < 4; pai = pai.parentElement, i++) {
    const inteiro = (pai.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (inteiro.length > 60) break;
    if (inteiro.length > 2) return { el: pai, texto: inteiro };
  }
  return { el, texto };
}

function procurarNovos() {
  const caixas: Caixa[] = [];
  const W = innerWidth, H = innerHeight;
  const vezes = new Map<string, number>(); // a mesma palavra três vezes (cheia e contornos) são três peças
  const juntos = new Set<HTMLElement>(); // palavras já contadas: as letras dentro delas não são outras peças
  for (const achado of document.querySelectorAll<HTMLElement>('#raiz *')) {
    if ([...juntos].some((j) => j.contains(achado))) continue;
    const { el, texto: proprio } = palavraDe(achado);
    if (el !== achado) juntos.add(el);
    const r = el.getBoundingClientRect();
    // aviso nosso não é elemento do vídeo; peça em montagem (texto pela metade) também não
    if (r.width < 6 || r.height < 6 || r.bottom < 0 || r.top > H || el.closest('[data-aviso]') || el.hasAttribute('data-fm')) continue;
    const estilo = getComputedStyle(el);
    const cor = estilo.backgroundColor !== 'rgba(0, 0, 0, 0)' ? estilo.backgroundColor : estilo.backgroundImage !== 'none' ? estilo.backgroundImage.slice(0, 60) : '';
    const imagem = el instanceof HTMLImageElement || el instanceof HTMLVideoElement || el instanceof HTMLCanvasElement;
    const desenho = el.tagName === 'svg' && !el.textContent?.trim(); // desenho inteiro é uma peça; com texto dentro, as peças são os textos
    const base = proprio ? `t:${proprio}` : imagem ? `i:${(el as HTMLImageElement).src ?? 'canvas'}` : desenho ? `s:${Math.round(r.width / 40)}x${Math.round(r.height / 40)}` : cor ? `c:${cor}:${Math.round(r.width / 40)}x${Math.round(r.height / 40)}` : '';
    if (!base) continue;
    const k = (vezes.get(base) ?? 0) + 1;
    vezes.set(base, k);
    const chave = `${base}#${k}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    if (montar) {
      el.setAttribute('data-fm', 'oculto');
      pecas.set(chave, el);
    }
    caixas.push({ id: chave, x: r.left / W, y: r.top / H, w: r.width / W, h: r.height / H, texto: proprio || undefined, cor: proprio || imagem ? undefined : estilo.backgroundColor, imagem: imagem || undefined });
  }
  if (!caixas.length) return;
  lembrar();
  // O cursor monta as oito peças que mais contam a história (textos, imagens, áreas grandes), na ordem da cena. As
  // miudezas (pontos, brilhos) ficam escondidas e entram juntas quando a cena toca.
  const peso = (c: Caixa) => (c.texto ? 3 : c.imagem ? 2.5 : 0) + Math.min(1, c.w * c.h) * 2 - (c.w * c.h < 0.004 ? 5 : 0);
  const escolhidas = new Set([...caixas].sort((a, b) => peso(b) - peso(a)).slice(0, 8));
  avisar({ tipo: 'elementos', caixas: caixas.filter((c) => escolhidas.has(c)) });
  if (montar) {
    clearTimeout(soltar);
    soltar = setTimeout(soltarTudo, 90_000); // 8 peças devagar levam até ~1 min
  }
}

/** Texto: as letras entram uma a uma no próprio texto da peça. Resto: pintado da esquerda para a direita. */
function escrever(id: string, ms: number) {
  const el = pecas.get(id);
  if (!el) return;
  el.setAttribute('data-fm', 'cinza');
  const no = [...el.childNodes].find((n): n is Text => n.nodeType === 3 && !!n.textContent?.trim());
  if (!no) {
    el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: ms, easing: 'ease-in-out' });
    return;
  }
  const inteiro = no.data;
  const inicio = performance.now();
  const passo = () => {
    const k = Math.min(inteiro.length, Math.ceil(((performance.now() - inicio) / ms) * inteiro.length));
    no.data = inteiro.slice(0, k); // o Player está pausado: o React não reescreve o texto no meio
    if (k < inteiro.length) requestAnimationFrame(passo);
  };
  no.data = '';
  requestAnimationFrame(passo);
}

function estilizar(id: string) {
  const el = pecas.get(id);
  if (!el) return;
  el.setAttribute('data-fm', 'cor');
  pecas.delete(id);
  setTimeout(() => el.getAttribute('data-fm') === 'cor' && el.removeAttribute('data-fm'), 1200);
}

addEventListener('message', (e) => {
  const m = e.data?.fm;
  if (!montar || e.source !== parent || !m) return;
  if (m.acao === 'escrever' && typeof m.id === 'string') escrever(m.id, Math.min(5000, Math.max(200, Number(m.ms) || 700)));
  else if (m.acao === 'estilo' && typeof m.id === 'string') estilizar(m.id);
  else if (m.acao === 'animar') {
    clearTimeout(soltar);
    soltarTudo();
  }
});

const quadroPronto = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 40))));
/** Quanto de texto aparece neste quadro: a montagem para onde a cena mostra mais. */
function textoNaTela() {
  let soma = 0;
  for (const el of document.querySelectorAll('#raiz *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 6 && r.height > 6 && r.bottom > 0 && r.top < innerHeight) soma += Math.sqrt(r.width * r.height);
  }
  return soma;
}

// Cena animada: um elemento pode só entrar mais tarde no loop. Com ?montar, para no quadro em que mais coisa aparece.
async function conferir() {
  const p = jogador?.p;
  const tela = document.getElementById('raiz')!;
  if (montar && p && jogador) {
    tela.style.visibility = 'hidden'; // a busca do quadro não pisca na tela
    p.pause();
    let melhor = Math.floor(jogador.total * 0.7), nota = -1;
    for (const fr of [0.3, 0.45, 0.6, 0.75, 0.9]) {
      const q = Math.floor(jogador.total * fr);
      p.seekTo(q);
      await quadroPronto();
      const n = textoNaTela();
      if (n > nota) [melhor, nota] = [q, n];
    }
    p.seekTo(melhor);
    await quadroPronto();
  }
  procurarNovos();
  tela.style.visibility = '';
  [900, 2200].forEach((ms) => setTimeout(procurarNovos, ms));
  // Nada novo para montar: volta a tocar.
  if (montar) setTimeout(() => !pecas.size && jogador?.p?.play(), 2500);
}
import.meta.hot?.on('vite:afterUpdate', () => void conferir());

const raiz = createRoot(document.getElementById('raiz')!);
carregar().then(
  (filme) => raiz.render(<Previa filme={filme} />),
  () => {
    // Arquivo pela metade enquanto a IA escreve: tenta de novo até carregar.
    raiz.render(aviso('A IA está ajustando esta cena…'));
    setTimeout(() => location.reload(), 2500);
  },
);
