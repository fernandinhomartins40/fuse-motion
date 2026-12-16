import React, { useEffect, useState } from 'react';
import { getRemotionEnvironment, OffthreadVideo, staticFile } from 'remotion';
import { C, MONO } from './tema';

/** Confere na prévia, a cada 2,5 s, se o arquivo já chegou (a outra etapa ainda pode estar gerando). */
export function useChegou(src: string, tipo: string): boolean {
  const renderizando = getRemotionEnvironment().isRendering;
  const [pronto, setPronto] = useState(renderizando);
  useEffect(() => {
    if (renderizando) return;
    let vivo = true;
    let t: ReturnType<typeof setTimeout>;
    const ver = () =>
      fetch(src, { method: 'HEAD', cache: 'no-store' })
        .then((r) => (r.ok && (r.headers.get('content-type') ?? '').startsWith(tipo) ? vivo && setPronto(true) : Promise.reject()))
        .catch(() => vivo && (t = setTimeout(ver, 2500)));
    ver();
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [src, tipo, renderizando]);
  return pronto;
}

/**
 * Clipe de vídeo gerado por IA (public/clipes/<nome>, MP4 vertical sem som), pedido em clipes.json.
 * Enquanto o arquivo não chega, um espaço reservado. Use dentro de uma Sequence para escolher quando começa.
 */
export const Clipe: React.FC<{ nome: string; style?: React.CSSProperties }> = ({ nome, style }) => {
  const src = staticFile(`clipes/${nome}`);
  if (!useChegou(src, 'video/'))
    return (
      <div style={{ display: 'grid', placeItems: 'center', border: `4px dashed ${C.azulClaro}`, borderRadius: 32, color: C.azulClaro, ...MONO, fontSize: 30, ...style }}>
        gerando clipe
      </div>
    );
  return <OffthreadVideo src={src} muted style={{ objectFit: 'cover', ...style }} />;
};
