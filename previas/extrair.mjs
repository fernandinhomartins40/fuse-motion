// Separa a animação de cada estilo da galeria num arquivo que a IA do app lê como referência (src/estilo/referencia.tsx).
// Grátis: site/estilos/codigo.json. Premium: campo "codigo" de licencas/premium.json, que só sai do servidor para quem comprou.
// Rodar na raiz depois de mexer em previas/src: OFICINA=<pasta com node_modules da oficina> node previas/extrair.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const ts = createRequire((process.env.OFICINA ?? raiz + 'oficina') + '/package.json')('typescript'); // o da raiz (7) não tem a API de análise
const ler = (a) => readFileSync(raiz + a, 'utf8');
const ARQUIVOS = ['abstrato', 'cinema', 'ilustracao', 'luxo', 'produto', 'retro', 'tipografia', 'tres', 'viral', 'novos1', 'novos2', 'alta', 'ia', 'social', 'vendas', 'esporte', 'datas', 'mundos'];
// Nome usado no texto: "...Inter" conta, "x.Inter" não. Na dúvida sobra uma importação, nunca falta.
const usa = (texto, nome) => new RegExp(`(?<![\\w$])(?<!(?<!\\.\\.)\\.)${nome}(?![\\w$])`).test(texto);

/** Todos os estilos de um arquivo: cada um com as suas peças e só as importações que usa. */
export function extrair(fonte) {
  const arv = ts.createSourceFile('x.tsx', fonte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imports = [], pecas = [];
  let mapa;
  for (const st of arv.statements) {
    const texto = fonte.slice(st.getFullStart(), st.getEnd()).trim();
    if (ts.isImportDeclaration(st)) imports.push(st);
    else if (ts.isExportAssignment(st)) mapa = st.expression;
    else {
      const nomes = [];
      const colher = (n) => (ts.isIdentifier(n) ? nomes.push(n.text) : n.elements.forEach((e) => e.name && colher(e.name)));
      if (ts.isVariableStatement(st)) st.declarationList.declarations.forEach((d) => colher(d.name));
      else if (st.name) nomes.push(st.name.text);
      pecas.push({ nomes, texto });
    }
  }
  while (ts.isAsExpression(mapa) || ts.isParenthesizedExpression(mapa)) mapa = mapa.expression;
  const saida = {};
  for (const prop of mapa.properties) {
    const id = prop.name.text, alvo = (prop.initializer ?? prop.name).getText(arv);
    const dentro = new Set();
    const juntar = (texto) => {
      for (const p of pecas) if (!dentro.has(p) && p.nomes.some((n) => usa(texto, n))) { dentro.add(p); juntar(p.texto); }
    };
    juntar(alvo);
    const corpo = pecas.filter((p) => dentro.has(p)).map((p) => p.texto).join('\n\n');
    const cabeca = imports.map((im) => {
      const de = im.moduleSpecifier.text.replace(/^\.\/(lib|logo)$/, '../motion'), c = im.importClause;
      const partes = [];
      if (c?.name) partes.push(c.name.text); // React: sempre
      const b = c?.namedBindings;
      if (b && ts.isNamespaceImport(b) && usa(corpo, b.name.text)) partes.push(`* as ${b.name.text}`);
      if (b && ts.isNamedImports(b)) {
        const l = b.elements.filter((e) => usa(corpo, e.name.text)).map((e) => e.getText(arv));
        if (l.length) partes.push(`{ ${l.join(', ')} }`);
      }
      return partes.length ? `import ${partes.join(', ')} from '${de}';` : '';
    }).filter(Boolean).join('\n');
    saida[id] = `${cabeca}\n\n${corpo}\n\nexport default ${alvo};\n`;
  }
  return saida;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const todos = Object.assign({}, ...ARQUIVOS.map((a) => extrair(ler(`previas/src/${a}.tsx`))));
  const catalogo = JSON.parse(ler('site/estilos/estilos.json')), premium = JSON.parse(ler('licencas/premium.json'));
  const faltam = catalogo.filter((e) => !todos[e.id]).map((e) => e.id);
  if (faltam.length) throw new Error(`Estilos sem animação: ${faltam.join(', ')}`);
  const gratis = Object.fromEntries(catalogo.filter((e) => !e.pacote).map((e) => [e.id, todos[e.id]]));
  writeFileSync(raiz + 'site/estilos/codigo.json', JSON.stringify(gratis, null, 1) + '\n');
  writeFileSync(raiz + 'licencas/premium.json', JSON.stringify(premium.map((e) => ({ ...e, codigo: todos[e.id] })), null, 2) + '\n');
  const t = Object.values(todos).map((x) => x.length).sort((a, b) => a - b);
  console.log(`${Object.keys(gratis).length} grátis, ${premium.length} premium; letras por estilo: ${t[0]} a ${t.at(-1)}, mediana ${t[t.length >> 1]}`);
}
