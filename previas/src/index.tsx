import React, { useEffect, useState } from 'react';
import { Composition, continueRender, delayRender, registerRoot, useCurrentFrame } from 'remotion';
import { FPS, TOTAL, Tela, X, Y } from './lib';
import abstrato from './abstrato';
import ilustracao from './ilustracao';
import produto from './produto';
import retro from './retro';
import tipografia from './tipografia';
import tres from './tres';
import luxo from './luxo';
import cinema from './cinema';
import viral from './viral';
import novos1 from './novos1';
import novos2 from './novos2';
import alta from './alta';
import ia from './ia';
import social from './social';
import vendas from './vendas';
import esporte from './esporte';
import datas from './datas';
import mundos from './mundos';

export const TODOS = { ...tipografia, ...produto, ...ilustracao, ...retro, ...abstrato, ...tres, ...luxo, ...cinema, ...viral, ...novos1, ...novos2, ...alta, ...ia, ...social, ...vendas, ...esporte, ...datas, ...mundos };
const comFontes = (C: React.FC<{ f: number }>): React.FC => () => {
  const f = useCurrentFrame(), [ok, setOk] = useState(document.fonts.check('40px Anton')), [h] = useState(() => delayRender('monta depois das fontes'));
  // As placas 3D desenham texto em canvas: só monta com as fontes prontas.
  useEffect(() => { Promise.all(['40px Anton', '800 40px Inter', '500 40px "JetBrains Mono"'].map(async (x) => { while (!document.fonts.check(x) || !document.fonts.size) await new Promise((r) => setTimeout(r, 20)); })).then(() => { setOk(true); continueRender(h); }); }, [h]);
  return <Tela bg="#000">{ok && <C f={f} />}</Tela>;
};
const CENAS = Object.entries(TODOS).map(([id, C]) => [id, comFontes(C)] as const);
registerRoot(() => <>{CENAS.map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={TOTAL} fps={FPS} width={X} height={Y} />)}</>);
