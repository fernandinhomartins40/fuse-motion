// Marcas dos clientes: o dono cadastra uma vez (nome, site, cores, fontes, regras, logo e telas) e usa em vários vídeos.
// Cada marca é uma pasta em <DADOS>/marcas/<id>, com marca.json e as pastas marca/ (logo) e telas/ (imagens).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { DADOS, gravarJson, idDoNome, lerJson, MOLDE, pastaProjeto, salvarProjeto, type Marca, type Projeto } from "./config.js";
import { fontesNoProjeto } from "./fontes.js";

const PASTA = join(DADOS, "marcas");
const PASTAS_DE_ARQUIVOS = ["marca", "telas"] as const;
const pastaMarca = (id: string) => join(PASTA, id);
const valido = (id: string) => /^[a-z0-9-]{1,80}$/.test(id) && existsSync(join(pastaMarca(id), "marca.json"));

export interface MarcaSalva { id: string; nome: string; cores: Marca["cores"]; logo?: string; videos: number }

export function lerMarca(id: string): Marca | undefined {
  return valido(id) ? lerJson<Marca>(join(pastaMarca(id), "marca.json")) : undefined;
}
export const arquivoDaMarca = (id: string, pasta: string, nome: string) => (valido(id) && (pasta === "marca" || pasta === "telas") && /^[\w.-]+$/.test(nome) ? join(pastaMarca(id), pasta, nome) : undefined);
const arquivos = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((n) => /\.(png|jpe?g|webp|svg)$/i.test(n)) : []);

export function listarMarcas(projetos: Projeto[]): MarcaSalva[] {
  if (!existsSync(PASTA)) return [];
  return readdirSync(PASTA)
    .filter(valido)
    .map((id) => {
      const m = lerMarca(id)!;
      return { id, nome: m.nome, cores: m.cores, logo: arquivos(join(pastaMarca(id), "marca"))[0], videos: projetos.filter((p) => p.marcaId === id).length };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** As telas de exemplo do molde não são da marca: ficam fora da biblioteca. */
const doMolde = (pasta: string, arquivo: string) => {
  const exemplo = join(MOLDE, "public", pasta, arquivo.split(/[\\/]/).at(-1)!);
  return existsSync(exemplo) && statSync(exemplo).size === statSync(arquivo).size;
};

/** Copia as pastas de arquivos de uma origem para um destino, trocando o que havia. */
function copiarArquivos(de: string, para: string) {
  for (const pasta of PASTAS_DE_ARQUIVOS) {
    rmSync(join(para, pasta), { recursive: true, force: true });
    mkdirSync(join(para, pasta), { recursive: true });
    if (existsSync(join(de, pasta))) cpSync(join(de, pasta), join(para, pasta), { recursive: true, filter: (a) => statSync(a).isDirectory() || !doMolde(pasta, a) });
  }
}

/** Guarda a marca do vídeo na biblioteca: atualiza a marca ligada a ele ou cria uma nova. Devolve o id. */
export function salvarMarcaDoProjeto(p: Projeto): string {
  const id = p.marcaId && valido(p.marcaId) ? p.marcaId : idDoNome(p.marca.nome || p.nome, existsSync(PASTA) ? readdirSync(PASTA) : []);
  mkdirSync(pastaMarca(id), { recursive: true });
  gravarJson(join(pastaMarca(id), "marca.json"), p.marca);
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
