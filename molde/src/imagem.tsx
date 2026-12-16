import React, { useEffect, useState } from 'react';
import { getRemotionEnvironment, Img, staticFile } from 'remotion';
import { C, MONO } from './tema';

/**
 * Imagem gerada pela IA de imagens (public/imagens/<nome>, PNG sem fundo). Pedida em imagens.json.
 * Na prévia, enquanto o arquivo não existe, mostra um espaço reservado e confere de novo a cada 2,5 s.
 * No render as imagens já existem; se faltar alguma, a cena sai sem ela em vez de quebrar.
 */
export const Imagem: React.FC<{ nome: string; style?: React.CSSProperties }> = ({ nome, style }) => {
  const src = staticFile(`imagens/${nome}`);
  const renderizando = getRemotionEnvironment().isRendering;
  const [pronta, setPronta] = useState(renderizando);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    if (renderizando) return;
    let vivo = true;
    let t: ReturnType<typeof setTimeout>;
    const ver = () =>
      fetch(src, { method: 'HEAD', cache: 'no-store' })
        .then((r) => (r.ok && (r.headers.get('content-type') ?? '').startsWith('image/') ? vivo && setPronta(true) : Promise.reject()))
        .catch(() => vivo && (t = setTimeout(ver, 2500)));
    ver();
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [src, renderizando]);
  if (falhou) return null;
  if (!pronta)
    return (
      <div style={{ display: 'grid', placeItems: 'center', border: `4px dashed ${C.azulClaro}`, borderRadius: 32, color: C.azulClaro, ...MONO, fontSize: 30, ...style }}>
        gerando imagem
      </div>
    );
  return <Img src={src} style={style} onError={() => setFalhou(true)} />;
};
