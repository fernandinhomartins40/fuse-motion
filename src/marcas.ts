// Marcas dos clientes: o dono cadastra uma vez (nome, site, cores, fontes, regras, logo e telas) e usa em vários vídeos.
// Cada marca é uma pasta em <DADOS>/marcas/<id>, com marca.json e as pastas marca/ (logo) e telas/ (imagens).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { DADOS, deExemplo, esperarArquivos, gravarJson, idDoNome, imagensDaPasta, lerJson, pastaProjeto, salvarProjeto, type Marca, type Projeto } from "./config.js";
import { fontesNoProjeto } from "./fontes.js";

const PASTA = join(DADOS, "marcas");
const PASTAS_DE_ARQUIVOS = ["marca", "telas"] as const;
export const pastaMarca = (id: string) => join(PASTA, id);
const valido = (id: string) => /^[a-z0-9-]{1,80}$/.test(id) && existsSync(join(pastaMarca(id), "marca.json"));

export interface MarcaSalva { id: string; nome: string; cores: Marca["cores"]; logo?: string; videos: number }

export function lerMarca(id: string): Marca | undefined {
  return valido(id) ? lerJson<Marca>(join(pastaMarca(id), "marca.json")) : undefined;
}
const idsDasMarcas = () => (existsSync(PASTA) ? readdirSync(PASTA) : []);
const mesmoNome = (a: string, b: string) => a.trim().localeCompare(b.trim(), "pt-BR", { sensitivity: "base" }) === 0;
/** Outra marca já cadastrada com este nome (sem ligar para maiúsculas e acentos). */
export const marcaComNome = (nome: string, menos?: string): string | undefined => idsDasMarcas().filter(valido).find((id) => id !== menos && mesmoNome(lerMarca(id)!.nome, nome));

/** Cadastra uma marca sem precisar de um vídeo. */
export function criarMarca(m: Marca): string {
  const id = idDoNome(m.nome, idsDasMarcas());
  gravarMarca(id, m);
  return id;
}
export const gravarMarca = (id: string, m: Marca): void => gravarJson(join(pastaMarca(id), "marca.json"), m);

export function listarMarcas(projetos: Projeto[]): MarcaSalva[] {
  if (!existsSync(PASTA)) return [];
  return readdirSync(PASTA)
    .filter(valido)
    .map((id) => {
      const m = lerMarca(id)!;
      return { id, nome: m.nome, cores: m.cores, logo: imagensDaPasta(join(pastaMarca(id), "marca"))[0], videos: projetos.filter((p) => p.marcaId === id).length };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Copia as pastas de arquivos de uma origem para um destino, trocando o que havia. */
function copiarArquivos(de: string, para: string) {
  for (const pasta of PASTAS_DE_ARQUIVOS) {
    esperarArquivos(() => rmSync(join(para, pasta), { recursive: true, force: true })); // a prévia pode estar lendo a imagem
    mkdirSync(join(para, pasta), { recursive: true });
    if (existsSync(join(de, pasta))) cpSync(join(de, pasta), join(para, pasta), { recursive: true, filter: (a) => statSync(a).isDirectory() || !deExemplo(a) });
  }
}

/** Guarda a marca do vídeo na biblioteca: atualiza a marca ligada a ele ou, com `nova` ou sem marca ligada, cria outra. Devolve o id. */
export function salvarMarcaDoProjeto(p: Projeto, nova = false): string {
  if (!p.marca.nome.trim()) p.marca.nome = p.nome;
  const id = !nova && p.marcaId && valido(p.marcaId) ? p.marcaId : idDoNome(p.marca.nome, idsDasMarcas());
  gravarMarca(id, p.marca);
  copiarArquivos(join(pastaProjeto(p.id), "public"), pastaMarca(id));
  p.marcaId = id;
  salvarProjeto(p);
  return id;
}

/** Aplica uma marca salva ao vídeo: dados, logo, telas e fontes. */
export async function aplicarMarca(p: Projeto, id: string): Promise<boolean> {
  const m = lerMarca(id);
  if (!m) return false;
  await fontesNoProjeto(pastaProjeto(p.id), [m.fontes.titulos, m.fontes.textos]).catch(() => {
    m.fontes = { titulos: "Anton", textos: "Inter" }; // sem internet para baixar a fonte: o vídeo segue com as embutidas
  });
  copiarArquivos(pastaMarca(id), join(pastaProjeto(p.id), "public"));
  p.marca = m;
  p.marcaId = id;
  salvarProjeto(p);
  return true;
}

/** Tira da biblioteca. Os vídeos já feitos guardam a cópia deles e não mudam. */
export function apagarMarca(id: string): void {
  if (valido(id)) rmSync(pastaMarca(id), { recursive: true, force: true });
}
