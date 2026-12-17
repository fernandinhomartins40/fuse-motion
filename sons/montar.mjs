// Monta a biblioteca de sons (só CC0, uso comercial sem crédito) a partir das fontes abaixo.
// uso: node sons/montar.mjs <cache> <saida>
//   cache = onde ficam os downloads e os zips abertos; saida = <id>.mp3 de cada som, para o release "sons-v1".
// Escreve sons/catalogo.json, que vai junto com o app: a IA escolhe por ele e o app baixa só o que ela usar.
// Precisa de ffmpeg e ffprobe no PATH e do tar do Windows (abre zip).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [, , cache, saida] = process.argv;
if (!cache || !saida) throw new Error("uso: node sons/montar.mjs <cache> <saida>");
mkdirSync(join(cache, "zip"), { recursive: true });
mkdirSync(saida, { recursive: true });
const UA = { "user-agent": "Mozilla/5.0" };
const OGA = "https://opengameart.org/sites/default/files/";

/** Pacotes do OpenGameArt, todos CC0 na página (conferido em 17/12/2026). */
const PACOTES = [
  { arquivo: "kenney_interfaceSounds.zip", pagina: "https://opengameart.org/content/interface-sounds", autor: "Kenney" },
  { arquivo: "UI_SFX_Set.zip", pagina: "https://opengameart.org/content/51-ui-sound-effects-buttons-switches-and-clicks", autor: "Kenney" },
  { arquivo: "Digital_SFX_Set.zip", pagina: "https://opengameart.org/content/63-digital-sound-effects-lasers-phasers-space-etc", autor: "Kenney" },
  { arquivo: "jingleSounds_Kenney.zip", pagina: "https://opengameart.org/node/22000", autor: "Kenney" },
  { arquivo: "swishes.zip", pagina: "https://opengameart.org/content/swishes-sound-pack", autor: "artisticdude" },
  { arquivo: "qubodup-timehitwind.zip", pagina: "https://opengameart.org/content/wind-hit-time-morph", autor: "qubodup" },
  { arquivo: "whoosh2_0.wav", pagina: "https://opengameart.org/content/air-whoosh", autor: "OpenGameArt" },
  { arquivo: "sounds_2.zip", pagina: "https://opengameart.org/content/ui-sounds", autor: "OpenGameArt" },
  { arquivo: "UISoundEffects.zip", pagina: "https://opengameart.org/content/7-assorted-sound-effects-menu-level-up", autor: "OpenGameArt" },
  { arquivo: "chill_beats.zip", pagina: "https://opengameart.org/content/chill-beats-collection", autor: "HoliznaCC0", trilha: "lo-fi chill, batida suave e urbana" },
  { arquivo: "funk_collection_.zip", pagina: "https://opengameart.org/content/funk-collection", autor: "HoliznaCC0", trilha: "funk com groove de baixo e guitarra, animado" },
  { arquivo: "happy_lo-fi_lofi_collection.zip", pagina: "https://opengameart.org/content/happy-lo-fi-lofi-collection", autor: "HoliznaCC0", trilha: "lo-fi alegre, leve e otimista" },
  { arquivo: "title_screens.zip", pagina: "https://opengameart.org/content/title-screens-beginnings-collection", autor: "HoliznaCC0", trilha: "abertura cinematográfica, crescendo épico" },
];

/** Álbuns do Free Music Archive: cada faixa é conferida na própria página (CC0 ou fica de fora). */
const FMA = "https://freemusicarchive.org/music/Loyalty_Freak_Music/";
const ALBUNS = {
  POSITIVE_ATTITUDE_: "folk acústico alegre, palmas e assobio, positivo",
  MELODIES_WITH_A_BEAT: "lo-fi hip-hop melódico, tranquilo",
  ROBOT_DANCE_: "eletrônica techno enérgica, batida forte",
  ROLLER_DISCO_DANCE_DANCE: "disco dançante com guitarra, muita energia",
  MINIMAL_AMBIENT_BOUNCE: "eletrônica minimalista, moderna e limpa",
  TO_CHILL_AND_STAY_AWAKE: "chill hop com jazz, sofisticado",
  INSTRUMENTAL_RB_BEATS_TO_SING_OR_RAP_ON: "hip-hop R&B instrumental, batida marcada",
};

/** Grupos de efeito: como a IA procura ("o que é" e "quando usar"). A ordem decide quem ganha o arquivo. */
const GRUPOS = [
  ["whoosh", /swish|swosh|whoosh/i, "whoosh de passagem: texto ou objeto atravessando a tela, corte rápido"],
  ["transicao", /transition|phaseJump|phaser|highUp|highDown|lowDown|slomo/i, "varredura de transição entre cenas, tom subindo ou descendo"],
  ["clique", /click|select|tick|button|Menu Move|rollover/i, "clique de interface: toque num botão, cursor clicando"],
  ["interruptor", /switch|toggle|^on$|^off$/i, "interruptor e chave liga e desliga, seleção de opção"],
  ["toque", /drop|pluck|bong|glass/i, "toque curto e cristalino: elemento pousando, ícone surgindo"],
  ["abrir", /maximize|open/i, "janela ou cartão abrindo, elemento crescendo"],
  ["fechar", /minimize|close|back/i, "janela ou cartão fechando, elemento saindo"],
  ["sucesso", /confirmation|complete|Level Up|Confirm|Ability|Pickup|powerUp/i, "sucesso e confirmação: aprovado, pronto, check"],
  ["erro", /error|question/i, "alerta, aviso ou erro: atenção, problema"],
  ["rolagem", /scroll|scratch/i, "rolagem de lista ou tela no celular"],
  ["glitch", /glitch|spaceTrash|zap|lowRandom/i, "glitch digital: falha, troca brusca, tecnologia"],
  ["digital", /laser|pepSound|tone/i, "bipe digital e tom eletrônico: dado aparecendo, tecnologia"],
  ["vinheta-orquestra", /jingles_HIT/i, "vinheta curta de orquestra: fecho de marca, logo aparecendo"],
  ["vinheta-cordas", /jingles_PIZZA/i, "vinheta curta de cordas em pizzicato, leve e divertida"],
  ["vinheta-sax", /jingles_SAX/i, "vinheta curta de saxofone, jazz e charme"],
  ["vinheta-steel", /jingles_STEEL/i, "vinheta curta de steel drum, tropical e alegre"],
  ["vinheta-8bit", /jingles_NES/i, "vinheta curta 8-bit, retrô e jogo"],
];

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 << 20 }).toString();
const segundos = (f) => Math.round(parseFloat(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f])) * 100) / 100;
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const audios = (pasta) => readdirSync(pasta, { recursive: true }).map((f) => join(pasta, f)).filter((f) => !/__MACOSX/.test(f) && /\.(ogg|wav|mp3)$/i.test(f) && statSync(f).isFile());

async function baixar(url, destino) {
  if (existsSync(destino) && statSync(destino).size > 0) return;
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
}

const catalogo = [];
const contagem = new Map();
function guardar(origem, item, trilha) {
  const n = (contagem.get(item.grupo) ?? 0) + 1;
  contagem.set(item.grupo, n);
  const id = trilha ? `trilha-${slug(item.titulo)}` : `${item.grupo}-${n}`;
  if (catalogo.some((c) => c.id === id)) return;
  const destino = join(saida, `${id}.mp3`);
  // Trilha: até 2 min 30 s com saída suave, volume de streaming (-16 LUFS). Efeito: só converte.
  const filtro = trilha ? ["-af", `atrim=0:150,afade=t=out:st=147:d=3,loudnorm=I=-16:TP=-1.5:LRA=11`] : ["-af", "silenceremove=start_periods=1:start_threshold=-60dB"];
  run("ffmpeg", ["-y", "-loglevel", "error", "-i", origem, ...filtro, "-ar", "44100", "-ac", "2", "-b:a", trilha ? "160k" : "128k", destino]);
  let s = 0;
  try { s = segundos(destino); } catch { /* saiu vazio: som baixo demais, todo cortado como silêncio */ }
  if (!(s > 0.05)) {
    rmSync(destino, { force: true });
    contagem.set(item.grupo, n - 1);
    return;
  }
  catalogo.push({ id, ...item, segundos: s });
}

// 1) Pacotes do OpenGameArt
for (const p of PACOTES) {
  const zip = join(cache, "zip", p.arquivo);
  await baixar(OGA + p.arquivo, zip);
  let pasta = join(cache, "x", p.arquivo.replace(/\.zip$/, ""));
  if (p.arquivo.endsWith(".zip")) {
    if (!existsSync(pasta)) {
      mkdirSync(pasta, { recursive: true });
      run(join(process.env.SystemRoot ?? "C:/Windows", "System32", "tar.exe"), ["-xf", zip, "-C", pasta]);
    }
  } else pasta = dirname(zip);
  const lista = p.arquivo.endsWith(".zip") ? audios(pasta) : [zip];
  // Mesmo som em mp3 e ogg: fica um só (o mp3).
  const unicos = [...new Map(lista.sort((a, b) => (extname(a) === ".mp3" ? -1 : 1) - (extname(b) === ".mp3" ? -1 : 1)).map((f) => [basename(f).replace(/(\.mp3)?\.(ogg|wav|mp3)$/i, ""), f])).values()].sort();
  for (const f of unicos) {
    const nome = basename(f).replace(/(\.mp3)?\.(ogg|wav|mp3)$/i, "");
    if (p.trilha) {
      const titulo = nome.replace(/^\d+\s*/, "").replace(/^HoliznaCC0\s*-\s*/, "");
      guardar(f, { tipo: "trilha", grupo: "trilha", titulo, descricao: p.trilha, autor: p.autor, fonte: p.pagina, licenca: "CC0" }, true);
      continue;
    }
    const g = GRUPOS.find(([, re]) => re.test(nome));
    if (!g) continue;
    // Interruptores: o pacote tem 45 quase iguais; 12 bastam.
    if (g[0] === "interruptor" && (contagem.get("interruptor") ?? 0) >= 12) continue;
    guardar(f, { tipo: "efeito", grupo: g[0], descricao: g[2], autor: p.autor, fonte: p.pagina, licenca: "CC0" });
  }
}

// 2) Free Music Archive (Loyalty Freak Music)
for (const [album, descricao] of Object.entries(ALBUNS)) {
  const h = await (await fetch(FMA + album, { headers: UA })).text();
  for (const m of h.matchAll(/data-track-info='([^']+)'/g)) {
    const f = JSON.parse(m[1].replace(/&quot;/g, '"'));
    if (catalogo.some((c) => c.fonte === f.url)) continue;
    const pagina = await (await fetch(f.url, { headers: UA })).text();
    if (!/creativecommons\.org\/publicdomain\/zero/.test(pagina)) continue; // sem CC0 na página da faixa: fora
    const mp3 = join(cache, "fma", `${f.id}.mp3`);
    mkdirSync(dirname(mp3), { recursive: true });
    await baixar(f.fileUrl, mp3);
    guardar(mp3, { tipo: "trilha", grupo: "trilha", titulo: f.title, descricao, autor: f.artistName, fonte: f.url, licenca: "CC0" }, true);
  }
}

// 3) Feitos aqui com o ffmpeg (CC0 nosso): sobe-tensão, impacto grave e whoosh largo, o que mais falta nos pacotes.
const lavfi = (id, grupo, descricao, expr, seg, extra = "") => {
  const destino = join(saida, `${id}.mp3`);
  run("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${seg}`, ...(extra ? ["-af", extra] : []), "-ac", "2", "-b:a", "128k", destino]);
  catalogo.push({ id, tipo: "efeito", grupo, descricao, autor: "Fusemotion", fonte: "gerado com ffmpeg", licenca: "CC0", segundos: segundos(destino) });
};
const ruido = "(random(0)*2-1)";
for (const [n, seg, f0, f1] of [[1, 1.5, 180, 1400], [2, 2.5, 120, 1800], [3, 4, 90, 2400]]) {
  const T = seg;
  lavfi(`subida-${n}`, "subida", `sobe-tensão de ${seg} s antes da revelação: título grande, logo, número`,
    `0.5*(t/${T})*(t/${T})*sin(2*PI*(${f0}*t+(${f1}-${f0})*t*t/(2*${T})))+0.25*(t/${T})*(t/${T})*${ruido}`, seg, `afade=t=out:st=${seg - 0.08}:d=0.08,highpass=f=60`);
}
for (const [n, f, dec] of [[1, 48, 3], [2, 38, 2], [3, 60, 5]]) {
  lavfi(`impacto-${n}`, "impacto", "impacto grave (boom): batida de revelação, logo caindo, corte forte",
    `0.9*sin(2*PI*(${f}+60*exp(-25*t))*t)*exp(-${dec}*t)+0.5*${ruido}*exp(-30*t)`, 2.5, "lowpass=f=4000,alimiter=limit=0.9");
}
for (const [n, seg, lp] of [[1, 0.6, 3000], [2, 0.9, 2000], [3, 1.4, 1500]]) {
  lavfi(`whoosh-largo-${n}`, "whoosh", "whoosh largo e suave: câmera passando, troca de cena",
    `${ruido}*pow(sin(PI*t/${seg}),3)`, seg, `bandpass=f=${lp}:width_type=o:w=2,volume=2.2,alimiter=limit=0.9`);
}
lavfi("queda-grave-1", "impacto", "queda grave (sub drop): o som afunda, entrada pesada", `0.9*sin(2*PI*(30*t+90*(1-exp(-3*t))/3))*exp(-1.5*t)`, 2, "alimiter=limit=0.9");

catalogo.sort((a, b) => a.tipo.localeCompare(b.tipo) || a.grupo.localeCompare(b.grupo) || a.id.localeCompare(b.id, "pt", { numeric: true }));
const repo = dirname(fileURLToPath(import.meta.url));
writeFileSync(join(repo, "catalogo.json"), JSON.stringify(catalogo, null, 1) + "\n");
const t = catalogo.filter((c) => c.tipo === "trilha").length;
console.log(`${catalogo.length} sons: ${t} trilhas e ${catalogo.length - t} efeitos em ${saida}`);
