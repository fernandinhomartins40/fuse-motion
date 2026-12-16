import { useEffect, useRef, useState } from "react";
import antigravity from "./assets/cursores/antigravity.png";
import ciano from "./assets/cursores/ciano.png";
import claude from "./assets/cursores/claude.png";
import codex from "./assets/cursores/codex.png";
import rosa from "./assets/cursores/rosa.png";
import { corNoCodigo, movimentos, textoNoCodigo } from "./leitura";

// Cursores por cima da prévia enquanto a IA cria. A prévia avisa onde cada elemento novo apareceu (molde/previa.tsx):
// o cursor da IA vai até ele, clica e desenha a caixa de seleção. O rosa aparece quando entra cor nova; o ciano, movimento.
const PRINCIPAL = { claude: [claude, "#E8734A"], codex: [codex, "#10A37F"], antigravity: [antigravity, "#3B82F6"] } as const;
const NOME = { claude: "Claude", codex: "ChatGPT", antigravity: "Antigravity" } as const;
export type ProvedorIa = keyof typeof PRINCIPAL;
export type Caixa = { x: number; y: number; w: number; h: number; texto?: string; cor?: string };

interface Ponto { x: number; y: number; clique: number; visivel: boolean }
const dentro = (v: number) => Math.min(92, Math.max(4, v));
const nomeDa = (c: Caixa) => (c.texto ? `"${c.texto.length > 28 ? `${c.texto.slice(0, 28)}…` : c.texto}"` : c.w > 0.9 && c.h > 0.9 ? "Fundo" : "Forma");

export function Agentes({ provedor, papel, codigo, salvo, cores, elementos }: { provedor: ProvedorIa; papel: string; codigo?: string; salvo: number; cores: Record<string, string>; elementos?: { n: number; caixas: Caixa[] } }) {
  const [ia, setIa] = useState<Ponto>({ x: 46, y: 40, clique: 0, visivel: true });
  const [cor, setCor] = useState<Ponto>({ x: 70, y: 70, clique: 0, visivel: false });
  const [mov, setMov] = useState<Ponto>({ x: 30, y: 25, clique: 0, visivel: false });
  const [sel, setSel] = useState<Caixa & { rotulo: string; n: number }>();
  const [digitando, setDigitando] = useState<{ texto: string; n: number }>();
  const [mancha, setMancha] = useState<{ cor: string; x: number; y: number; n: number }>();
  const fila = useRef<Caixa[]>([]);
  const ultimo = useRef({ texto: "", cor: "", mov: 0 });
  const [passo, setPasso] = useState(0);

  // Elementos novos entram numa fila: o cursor trabalha um de cada vez, como uma pessoa.
  useEffect(() => {
    if (elementos?.caixas.length) {
      fila.current.push(...elementos.caixas);
      setPasso((n) => n + 1);
    }
  }, [elementos]);
  useEffect(() => {
    const c = fila.current.shift();
    if (!c) return;
    const x = dentro((c.x + Math.min(c.w, 0.5) * 0.5) * 100), y = dentro((c.y + Math.min(c.h, 0.3) * 0.5) * 100);
    setIa((p) => ({ ...p, x, y, visivel: true }));
    const t1 = setTimeout(() => {
      setIa((p) => ({ ...p, clique: p.clique + 1 }));
      setSel({ ...c, rotulo: nomeDa(c), n: Date.now() });
      if (c.cor && !c.texto) {
        setCor({ x: dentro(x + 9), y: dentro(y + 7), clique: Date.now(), visivel: true });
        setMancha({ cor: c.cor, x, y, n: Date.now() });
      }
    }, 750);
    const t2 = setTimeout(() => setPasso((n) => n + 1), 1500);
    return () => (clearTimeout(t1), clearTimeout(t2));
  }, [passo]);

  // O que ela está escrevendo agora: texto novo vira digitação; cor nova chama o cursor rosa; movimento, o ciano.
  useEffect(() => {
    if (!codigo) return;
    const u = ultimo.current;
    const t = textoNoCodigo(codigo);
    if (t && t !== u.texto) setDigitando({ texto: (u.texto = t), n: 0 });
    const c = corNoCodigo(codigo, cores);
    if (c && c !== u.cor) {
      u.cor = c;
      setCor((p) => ({ x: dentro(ia.x + 12), y: dentro(ia.y + 10), clique: p.clique + 1, visivel: true }));
    }
    const m = movimentos(codigo);
    if (m !== u.mov) {
      u.mov = m;
      setMov((p) => ({ x: dentro(ia.x - 14 + (m % 3) * 6), y: dentro(ia.y - 12), clique: p.clique + 1, visivel: true }));
    }
  }, [codigo, cores]); // eslint-disable-line react-hooks/exhaustive-deps

  // Os de apoio somem 2,5 s depois de agir; a seleção, 3 s depois de feita.
  useEffect(() => {
    if (!cor.visivel) return;
    const t = setTimeout(() => setCor((p) => ({ ...p, visivel: false })), 2500);
    return () => clearTimeout(t);
  }, [cor.clique, cor.visivel]);
  useEffect(() => {
    if (!mov.visivel) return;
    const t = setTimeout(() => setMov((p) => ({ ...p, visivel: false })), 2500);
    return () => clearTimeout(t);
  }, [mov.clique, mov.visivel]);
  useEffect(() => {
    if (!sel) return;
    const t = setTimeout(() => setSel(undefined), 3000);
    return () => clearTimeout(t);
  }, [sel]);
  useEffect(() => {
    if (salvo) setIa((p) => ({ ...p, clique: p.clique + 1 }));
  }, [salvo]);
  useEffect(() => {
    if (!digitando) return;
    const t = digitando.n < digitando.texto.length ? setTimeout(() => setDigitando((d) => d && { ...d, n: d.n + 1 }), 38) : setTimeout(() => setDigitando(undefined), 3500);
    return () => clearTimeout(t);
  }, [digitando]);

  const [img, tom] = PRINCIPAL[provedor];
  return (
    <div className="agentes" aria-hidden="true" style={{ ["--tom" as string]: tom }}>
      {mancha && <i key={mancha.n} className="mancha" style={{ left: `${mancha.x}%`, top: `${mancha.y}%`, background: mancha.cor }} />}
      {sel && (
        <div key={sel.n} className="selecao" style={{ left: `${sel.x * 100}%`, top: `${sel.y * 100}%`, width: `${sel.w * 100}%`, height: `${sel.h * 100}%` }}>
          <span>{sel.rotulo}</span>
          <i /><i /><i /><i />
        </div>
      )}
      {digitando && (
        <div className="digitando" style={{ left: `${Math.min(ia.x, 56)}%`, top: `${ia.y}%` }}>
          {digitando.texto.slice(0, digitando.n)}<i />
        </div>
      )}
      <Seta c={mov} img={ciano} tom="#06B6D4" nome="movimento" />
      <Seta c={cor} img={rosa} tom="#EC4899" nome="cores" />
      <Seta c={ia} img={img} tom={tom} nome={`${NOME[provedor]} · ${papel}`} />
    </div>
  );
}

function Seta({ c, img, tom, nome }: { c: Ponto; img: string; tom: string; nome: string }) {
  return (
    <div className={`cursor-ia${c.visivel ? "" : " oculto-cursor"}`} style={{ transform: `translate(${c.x}cqw, ${c.y}cqh)`, ["--tom" as string]: tom }}>
      <span className="anel" />
      {c.clique > 0 && <span key={c.clique} className="clique" />}
      <img src={img} alt="" />
      <span className={`rotulo${c.x > 60 ? " esquerda" : ""}`}>{nome}</span>
    </div>
  );
}
