import { useEffect, useRef, useState } from "react";
import antigravity from "./assets/cursores/antigravity.png";
import ciano from "./assets/cursores/ciano.png";
import claude from "./assets/cursores/claude.png";
import codex from "./assets/cursores/codex.png";
import rosa from "./assets/cursores/rosa.png";

// Cursores por cima da prévia enquanto a IA cria. A prévia (molde/previa.tsx, ?montar) esconde cada peça nova e espera:
// o cursor da IA chega, clica e arrasta enquanto a peça surge (texto letra por letra, o resto pintado) em cinza; o rosa
// clica e ela ganha a cor; quando acabam as peças, o ciano clica e a cena volta a tocar, animada.
export const PRINCIPAL = { claude: [claude, "#E8734A"], codex: [codex, "#10A37F"], antigravity: [antigravity, "#3B82F6"] } as const;
export const NOME = { claude: "Claude", codex: "ChatGPT", antigravity: "Antigravity" } as const;
export type ProvedorIa = keyof typeof PRINCIPAL;
export type Caixa = { id: string; x: number; y: number; w: number; h: number; texto?: string; cor?: string; imagem?: boolean };
type Acao = "escrever" | "estilo" | "animar";

interface Ponto { x: number; y: number; clique: number; visivel: boolean; ms?: number }
const dentro = (v: number) => Math.min(92, Math.max(4, v));
export const nomeDa = (c: Caixa) => (c.texto ? `"${c.texto.length > 28 ? `${c.texto.slice(0, 28)}…` : c.texto}"` : c.imagem ? "Imagem" : c.w > 0.9 && c.h > 0.9 ? "Fundo" : "Forma");
/** Quanto tempo a peça leva para surgir: texto pelo número de letras. */
export const tempoDe = (c: Caixa) => (c.texto ? Math.min(4000, Math.max(900, c.texto.length * 120)) : c.w > 0.9 && c.h > 0.9 ? 1600 : 1200);
// Devagar de propósito: o dono vê cada peça chegar, ficar em cinza e só então ganhar a cor.
const CHEGAR = 900, CINZA = 900, PINTAR = 1300;

export function Agentes({ provedor, papel, salvo, elementos, mandar, aoMontar }: { provedor: ProvedorIa; papel: string; salvo: number; elementos?: { n: number; caixas: Caixa[] }; mandar: (acao: Acao, id?: string, ms?: number) => void; aoMontar: (montando: boolean) => void }) {
  const [ia, setIa] = useState<Ponto>({ x: 46, y: 40, clique: 0, visivel: true });
  const [cor, setCor] = useState<Ponto>({ x: 70, y: 70, clique: 0, visivel: false });
  const [mov, setMov] = useState<Ponto>({ x: 30, y: 25, clique: 0, visivel: false });
  const [sel, setSel] = useState<Caixa & { rotulo: string; n: number }>();
  const [mancha, setMancha] = useState<{ cor: string; x: number; y: number; n: number }>();
  const fila = useRef<Caixa[]>([]);
  const andando = useRef(false);
  const relogios = useRef<ReturnType<typeof setTimeout>[]>([]);
  const depois = (ms: number, f: () => void) => relogios.current.push(setTimeout(f, ms));

  // Uma peça de cada vez, como uma pessoa: chega, clica, arrasta enquanto ela surge, pinta. Fila vazia: anima a cena.
  const proximo = () => {
    const c = fila.current.shift();
    if (!c) {
      andando.current = false;
      setMov({ x: 50, y: 55, clique: 0, visivel: true, ms: CHEGAR });
      depois(CHEGAR, () => {
        setMov((p) => ({ ...p, clique: Date.now() }));
        mandar("animar");
        aoMontar(false);
      });
      return;
    }
    andando.current = true;
    const ms = tempoDe(c);
    const y = dentro((c.y + Math.min(c.h, 0.3) * 0.5) * 100);
    const x0 = dentro(c.x * 100 + 1), x1 = dentro((c.x + Math.min(c.w, 0.95)) * 100 - 2);
    setIa((p) => ({ ...p, x: x0, y, visivel: true, ms: CHEGAR }));
    depois(CHEGAR, () => {
      setIa((p) => ({ ...p, x: x1, clique: p.clique + 1, ms }));
      mandar("escrever", c.id, ms);
    });
    depois(CHEGAR + ms, () => {
      setSel({ ...c, rotulo: nomeDa(c), n: Date.now() });
      setCor({ x: dentro(x1 - 6), y: dentro(y + 6), clique: 0, visivel: true, ms: CINZA - 100 });
    });
    depois(CHEGAR + ms + CINZA, () => {
      setCor((p) => ({ ...p, clique: Date.now() }));
      if (c.cor) setMancha({ cor: c.cor, x: x1, y, n: Date.now() });
      mandar("estilo", c.id);
    });
    depois(CHEGAR + ms + CINZA + PINTAR, proximo);
  };

  useEffect(() => {
    if (!elementos?.caixas.length) return;
    fila.current.push(...elementos.caixas);
    if (andando.current) return;
    aoMontar(true);
    proximo();
  }, [elementos]); // eslint-disable-line react-hooks/exhaustive-deps
  // Saiu da tela no meio da montagem: a cena não fica presa em "montando".
  useEffect(() => () => {
    relogios.current.forEach(clearTimeout);
    if (andando.current) aoMontar(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Os de apoio somem 2 s depois de agir; a seleção, 2,5 s depois de feita.
  useEffect(() => {
    if (!cor.visivel || !cor.clique) return;
    const t = setTimeout(() => setCor((p) => ({ ...p, visivel: false })), 2000);
    return () => clearTimeout(t);
  }, [cor.clique, cor.visivel]);
  useEffect(() => {
    if (!mov.visivel || !mov.clique) return;
    const t = setTimeout(() => setMov((p) => ({ ...p, visivel: false })), 2000);
    return () => clearTimeout(t);
  }, [mov.clique, mov.visivel]);
  useEffect(() => {
    if (!sel) return;
    const t = setTimeout(() => setSel(undefined), 2500);
    return () => clearTimeout(t);
  }, [sel]);
  useEffect(() => {
    if (salvo) setIa((p) => ({ ...p, clique: p.clique + 1 }));
  }, [salvo]);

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
      <Seta c={mov} img={ciano} tom="#06B6D4" nome="movimento" />
      <Seta c={cor} img={rosa} tom="#EC4899" nome="cores" />
      <Seta c={ia} img={img} tom={tom} nome={`${NOME[provedor]} · ${papel}`} />
    </div>
  );
}

function Seta({ c, img, tom, nome }: { c: Ponto; img: string; tom: string; nome: string }) {
  return (
    <div className={`cursor-ia${c.visivel ? "" : " oculto-cursor"}`} style={{ transform: `translate(${c.x}cqw, ${c.y}cqh)`, transitionDuration: `${c.ms ?? 700}ms, 400ms`, ["--tom" as string]: tom }}>
      <span className="anel" />
      {c.clique > 0 && <span key={c.clique} className="clique" />}
      <img src={img} alt="" />
      <span className={`rotulo${c.x > 60 ? " esquerda" : ""}`}>{nome}</span>
    </div>
  );
}
