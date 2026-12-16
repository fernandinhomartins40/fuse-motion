import { useEffect, useRef, useState } from "react";
import ciano from "./assets/cursores/ciano.png";
import claude from "./assets/cursores/claude.png";
import codex from "./assets/cursores/codex.png";
import antigravity from "./assets/cursores/antigravity.png";
import rosa from "./assets/cursores/rosa.png";
import { corNoCodigo, movimentos, textoNoCodigo } from "./leitura";

// Cursores por cima da prévia enquanto a IA cria: tudo sai do código que ela está escrevendo agora.
// Textos novos o cursor da IA digita; cores novas o cursor rosa aplica; movimentos novos o ciano arrasta.
const PRINCIPAL = { claude: [claude, "#E07A52"], codex: [codex, "#19C37D"], antigravity: [antigravity, "#4C8DFF"] } as const;
const NOME = { claude: "Claude", codex: "ChatGPT", antigravity: "Antigravity" } as const;
export type ProvedorIa = keyof typeof PRINCIPAL;

/** Lugar "aleatório" fixo para cada texto: o mesmo texto volta ao mesmo ponto. */
// Cada cursor trabalha numa região da tela, para não se amontoarem: x e y em % do quadro.
const ZONA = { ia: [[14, 62], [16, 74]], cor: [[52, 82], [56, 86]], mov: [[10, 42], [8, 38]] } as const;
const lugar = (chave: string, [[x0, x1], [y0, y1]]: (typeof ZONA)[keyof typeof ZONA]): [number, number] => {
  let h = 2166136261;
  for (const c of chave) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const a = (h >>> 0) / 4294967296, b = ((Math.imul(h, 2654435761) >>> 0) % 1000) / 1000;
  return [x0 + a * (x1 - x0), y0 + b * (y1 - y0)];
};

interface Cursor { x: number; y: number; clique: number }
const inicio = (x: number, y: number): Cursor => ({ x, y, clique: 0 });

export function Agentes({ provedor, papel, codigo, salvo, cores }: { provedor: ProvedorIa; papel: string; codigo?: string; salvo: number; cores: Record<string, string> }) {
  const [ia, setIa] = useState(inicio(40, 46));
  const [cor, setCor] = useState(inicio(82, 78));
  const [mov, setMov] = useState(inicio(24, 20));
  const [digitando, setDigitando] = useState<{ texto: string; n: number; x: number; y: number }>();
  const [mancha, setMancha] = useState<{ cor: string; x: number; y: number; id: number }>();
  const ultimo = useRef({ texto: "", cor: "", mov: 0 });

  useEffect(() => {
    if (!codigo) return;
    const u = ultimo.current;
    const t = textoNoCodigo(codigo);
    if (t && t !== u.texto) {
      u.texto = t;
      const [x, y] = lugar(t, ZONA.ia);
      setIa((c) => ({ x, y, clique: c.clique + 1 }));
      setDigitando({ texto: t, n: 0, x, y });
    }
    const c = corNoCodigo(codigo, cores);
    if (c && c !== u.cor) {
      u.cor = c;
      const [x, y] = lugar(c + codigo.length, ZONA.cor);
      setCor((k) => ({ x, y, clique: k.clique + 1 }));
      setMancha({ cor: c, x, y, id: Date.now() });
    }
    const m = movimentos(codigo);
    if (m !== u.mov) {
      u.mov = m;
      const [x, y] = lugar(`mov${m}`, ZONA.mov);
      setMov((k) => ({ x, y, clique: k.clique + 1 }));
    }
  }, [codigo, cores]);

  // Cada gravação da cena é um clique do cursor da IA.
  useEffect(() => {
    if (salvo) setIa((c) => ({ ...c, clique: c.clique + 1 }));
  }, [salvo]);

  // Digita uma letra por vez; o texto some 4 s depois de completo.
  useEffect(() => {
    if (!digitando) return;
    const t = digitando.n < digitando.texto.length
      ? setTimeout(() => setDigitando((d) => d && { ...d, n: d.n + 1 }), 38)
      : setTimeout(() => setDigitando(undefined), 4000);
    return () => clearTimeout(t);
  }, [digitando]);

  // Parado sem novidade, cada cursor balança um pouco no lugar: a IA continua ali.
  const [, setTique] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTique((n) => n + 1), 2200);
    return () => clearInterval(t);
  }, []);
  const deriva = (c: Cursor, s: number): Cursor => ({ ...c, x: c.x + Math.sin(Date.now() / 900 + s) * 1.6, y: c.y + Math.cos(Date.now() / 1100 + s) * 1.4 });

  const [img, tom] = PRINCIPAL[provedor];
  return (
    <div className="agentes" aria-hidden="true">
      {mancha && <i key={mancha.id} className="mancha" style={{ left: `${mancha.x}%`, top: `${mancha.y}%`, background: mancha.cor }} />}
      {digitando && (
        <div className="digitando" style={{ left: `${Math.min(digitando.x, 58)}%`, top: `${digitando.y}%`, borderColor: tom }}>
          {digitando.texto.slice(0, digitando.n)}<i style={{ background: tom }} />
        </div>
      )}
      <Seta c={deriva(mov, 2)} img={ciano} tom="#37D7FF" nome={`${NOME[provedor]} · movimento`} />
      <Seta c={deriva(cor, 4)} img={rosa} tom="#FF4FD8" nome={`${NOME[provedor]} · cores`} />
      <Seta c={deriva(ia, 0)} img={img} tom={tom} nome={`${NOME[provedor]} · ${papel}`} />
    </div>
  );
}

function Seta({ c, img, tom, nome }: { c: Cursor; img: string; tom: string; nome: string }) {
  return (
    <div className="cursor-ia" style={{ transform: `translate(${c.x}cqw, ${c.y}cqh)`, ["--tom" as string]: tom }}>
      <span className="anel" />
      {c.clique > 0 && <span key={c.clique} className="clique" />}
      <img src={img} alt="" />
      <span className={`rotulo${c.x > 55 ? " esquerda" : ""}`}>{nome}</span>
    </div>
  );
}
