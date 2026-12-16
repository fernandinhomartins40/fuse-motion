import { useEffect, useRef } from "react";

// Picos já calculados por endereço: a mesma fala não é decodificada duas vezes.
const cache = new Map<string, Promise<Float32Array | null>>();

/** Picos (0-1) de um áudio, `n` colunas. null se o arquivo não existe ou não decodifica. */
function picos(url: string, n: number, ate?: number): Promise<Float32Array | null> {
  const chave = `${url}#${n}#${ate}`;
  if (!cache.has(chave))
    cache.set(
      chave,
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((b) => new AudioContext().decodeAudioData(b))
        .then((a) => {
          const tudo = a.getChannelData(0);
          const d = ate ? tudo.subarray(0, Math.min(tudo.length, Math.round(ate * a.sampleRate))) : tudo; // só o trecho que entra no vídeo
          const passo = Math.max(1, Math.floor(d.length / n));
          const p = new Float32Array(n);
          for (let i = 0; i < n; i++) {
            let m = 0;
            for (let j = i * passo; j < Math.min(d.length, (i + 1) * passo); j += 8) m = Math.max(m, Math.abs(d[j]));
            p[i] = m;
          }
          const maior = Math.max(...p, 1e-6);
          return p.map((v) => v / maior);
        })
        .catch(() => null),
    );
  return cache.get(chave)!;
}

/** Forma de onda em verde-limão, espelhada, como na linha do tempo do desenho. */
export function Onda({ url, colunas = 160, altura = 1, ate, style }: { url: string; colunas?: number; altura?: number; ate?: number; style?: React.CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let vivo = true;
    picos(url, colunas, ate).then((p) => {
      const c = ref.current;
      if (!vivo || !c || !p) return;
      const w = (c.width = c.clientWidth * devicePixelRatio);
      const h = (c.height = c.clientHeight * devicePixelRatio);
      const g = c.getContext("2d")!;
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#c6ff00";
      const col = w / p.length;
      p.forEach((v, i) => {
        const a = Math.max(1, v * h * 0.92 * altura);
        g.fillRect(i * col, (h - a) / 2, Math.max(1, col * 0.55), a);
      });
    });
    return () => {
      vivo = false;
    };
  }, [url, colunas, altura, ate]);
  return <canvas ref={ref} style={style} aria-hidden="true" />;
}
