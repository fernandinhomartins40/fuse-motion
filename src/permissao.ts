// Comandos que a IA roda sem perguntar: ler arquivos do próprio projeto e conferir o TypeScript. Na dúvida, pergunta ao dono.
import { isAbsolute, relative, resolve } from "node:path";

const LEITURA = new Set(
  ("get-content gc cat type get-childitem gci ls dir select-string sls rg grep select-object select measure-object sort-object " +
    "test-path get-location pwd write-output echo head tail wc out-string").split(" "),
);
const TSC = new Set(["--noemit", "-p", "--project", ".", "tsconfig.json", "--pretty", "false"]);

/** Tira o `powershell.exe -Command '...'` que o Codex põe em volta. Só o PowerShell do Windows, nunca um da pasta do projeto. */
function desembrulhar(comando: string): string | undefined {
  const m = /^"?([a-z]:[^"]*?\\(?:powershell|pwsh)\.exe)"?((?: -(?:NoProfile|NoLogo|NonInteractive))*) -(?:Command|c) ([\s\S]+)$/i.exec(comando.trim());
  if (!m) return /^"?[a-z]:\\/i.test(comando.trim()) ? undefined : comando;
  if (!/^c:\\(windows\\(system32|syswow64)\\windowspowershell\\v1\.0|program files\\powershell\\\d+)\\[^\\]+$/i.test(m[1].replace(/\\\\/g, "\\"))) return undefined;
  const t = m[3];
  if (t.startsWith("'") && t.endsWith("'") && t.length > 1) {
    const dentro = t.slice(1, -1);
    return dentro.includes("'") ? undefined : dentro;
  }
  if (t.startsWith('"') && t.endsWith('"') && t.length > 1) {
    const dentro = t.slice(1, -1);
    return /(^|[^\\])(\\\\)*"/.test(dentro) ? undefined : dentro.replace(/\\(["$`\\])/g, "$1");
  }
  return t;
}

/** Separa em comandos e palavras. undefined = tem variável, bloco, redirecionamento ou aspas que cada shell lê de um jeito. */
function separar(comando: string): string[][] | undefined {
  if (/[‘’‚‛“”„]|\\["']|--%/.test(comando)) return undefined;
  const comandos: string[][] = [[]];
  let palavra: string | undefined;
  let aspas = "";
  const fechar = () => {
    if (palavra !== undefined) comandos.at(-1)!.push(palavra);
    palavra = undefined;
  };
  for (let i = 0; i < comando.length; i++) {
    const c = comando[i];
    if (aspas) {
      if (c === aspas) aspas = "";
      else if (aspas === '"' && (c === "$" || c === "`")) return undefined;
      else palavra += c;
      continue;
    }
    const descarte = /^\s2>(\$null|\/dev\/null|&1)(?=\s|[;|]|$)/.exec(comando.slice(i));
    if (descarte) {
      i += descarte[0].length - 1;
      fechar();
    } else if (c === "'" || c === '"') {
      aspas = c;
      palavra ??= "";
    } else if (c === ";" || c === "|" || c === "\n" || comando.startsWith("&&", i)) {
      if (comando.startsWith("&&", i) || comando.startsWith("||", i)) i++;
      fechar();
      comandos.push([]);
    } else if (/\s/.test(c)) fechar();
    else if ("$`(){}<>@&#".includes(c)) return undefined;
    else palavra = (palavra ?? "") + c;
  }
  if (aspas) return undefined;
  fechar();
  return comandos.filter((x) => x.length);
}

/** imagens = pasta onde o ChatGPT grava as imagens geradas: dali ele pode copiar um PNG para public/imagens, e só isso. */
export function comandoLivre(pasta: string, comando: string, cwd = pasta, imagens?: string): boolean {
  const raiz = resolve(pasta);
  const caminho = (p: string) => resolve(raiz, p.replace(/^\/([a-z])\//i, "$1:/"));
  const dentro = (p: string, base: string) => {
    const r = relative(base, caminho(p));
    return r === "" || (r !== ".." && !/^\.\.[\\/]/.test(r) && !isAbsolute(r));
  };
  if (relative(raiz, resolve(cwd)) !== "") return false;
  const texto = desembrulhar(comando);
  const comandos = texto === undefined ? undefined : separar(texto);
  if (!comandos?.length) return false;
  return comandos.every(([nome, ...args]) => {
    const n = nome.toLowerCase();
    if (n === "cd" || n === "set-location") return args.length === 1 && caminho(args[0]) === raiz;
    if (n === "node")
      return args[0]?.replace(/\\/g, "/") === "../node_modules/typescript/bin/tsc" && args.some((a) => a.toLowerCase() === "--noemit") && args.slice(1).every((a) => TSC.has(a.toLowerCase()));
    if (imagens && n === "out-null") return args.length === 0;
    if (imagens && (n === "new-item" || n === "mkdir" || n === "md")) {
      const alvo = args.filter((a) => !/^-(itemtype|force|path)$/i.test(a) && !/^directory$/i.test(a));
      return alvo.length === 1 && dentro(alvo[0], resolve(raiz, "public", "imagens"));
    }
    if (imagens && (n === "copy-item" || n === "cp" || n === "copy")) {
      const [de, para, ...resto] = args.filter((a) => !/^-(literalpath|path|destination|force)$/i.test(a));
      return !resto.length && /\.png$/i.test(de ?? "") && /\.png$/i.test(para ?? "") && dentro(de, resolve(imagens)) && dentro(para, resolve(raiz, "public", "imagens"));
    }
    if (!LEITURA.has(n)) return false;
    if ((n === "rg" || n === "grep") && args.some((a) => /^(-f|--file|--pre|--hostname-bin)/.test(a) && a !== "--files")) return false;
    // O texto procurado não é caminho: o primeiro argumento solto do rg e do grep, ou o que vem depois de -Pattern.
    const procurado = n === "rg" || n === "grep" ? (args.includes("--files") ? -1 : args.findIndex((a) => !a.startsWith("-"))) : args.findIndex((a) => a.toLowerCase() === "-pattern") + 1 || -1;
    return args.every((a, i) => {
      if (i === procurado) return true;
      return a.split(",").every((p) => {
        if (!/\.\.|:|^[\\/~]/.test(p)) return true;
        if (p.startsWith("-") || p.startsWith("~") || /^[\\/]{2}/.test(p) || /:/.test(p.replace(/^[a-z]:[\\/]/i, ""))) return false;
        return dentro(p, raiz) || dentro(p, resolve(raiz, "..", "node_modules"));
      });
    });
  });
}

/** Caminho dentro de uma das pastas (o vídeo e as peças do Remotion); nunca a pasta de outro vídeo. */
export const leituraLivre = (caminho: string, pastas: string[]) =>
  pastas.some((p) => {
    const r = relative(p, resolve(p, caminho));
    return !r.startsWith("..") && !isAbsolute(r);
  });
