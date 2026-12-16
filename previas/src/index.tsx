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

export const TODOS = { ...tipografia, ...produto, ...ilustracao, ...retro, ...abstrato, ...tres, ...luxo, ...cinema, ...viral };
const comFontes = (C: React.FC<{ f: number }>): React.FC => () => {
  const f = useCurrentFrame(), [ok, setOk] = useState(document.fonts.check('40px Anton')), [h] = useState(() => delayRender('monta depois das fontes'));
  // As placas 3D desenham texto em canvas: só monta com as fontes prontas.
  useEffect(() => { Promise.all(['40px Anton', '800 40px Inter', '500 40px "JetBrains Mono"'].map(async (x) => { while (!document.fonts.check(x) || !document.fonts.size) await new Promise((r) => setTimeout(r, 20)); })).then(() => { setOk(true); continueRender(h); }); }, [h]);
  return <Tela bg="#000">{ok && <C f={f} />}</Tela>;
};
const CENAS = Object.entries(TODOS).map(([id, C]) => [id, comFontes(C)] as const);
registerRoot(() => <>{CENAS.map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={TOTAL} fps={FPS} width={X} height={Y} />)}</>);
