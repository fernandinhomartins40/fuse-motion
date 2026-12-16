import React, { useState } from 'react';
import { Img, staticFile } from 'remotion';
import { useChegou } from './clipe';
import { C, MONO } from './tema';

/**
 * Imagem gerada pela IA de imagens (public/imagens/<nome>, PNG sem fundo). Pedida em imagens.json.
 * Na prévia, enquanto o arquivo não existe, mostra um espaço reservado. No render, se faltar, a cena sai sem ela.
 */
export const Imagem: React.FC<{ nome: string; style?: React.CSSProperties }> = ({ nome, style }) => {
  const src = staticFile(`imagens/${nome}`);
  const pronta = useChegou(src, 'image/');
  const [falhou, setFalhou] = useState(false);
  if (falhou) return null;
  if (!pronta)
    return (
      <div style={{ display: 'grid', placeItems: 'center', border: `4px dashed ${C.azulClaro}`, borderRadius: 32, color: C.azulClaro, ...MONO, fontSize: 30, ...style }}>
        gerando imagem
      </div>
    );
  return <Img src={src} style={style} onError={() => setFalhou(true)} />;
};
