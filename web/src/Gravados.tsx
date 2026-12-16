import { useRef, useState } from "react";
import { Film, LoaderCircle, Trash2, Upload } from "lucide-react";
import { api, mmss, type Projeto } from "./api";

/** Vídeos que o dono gravou: a IA corta pausas e erros e põe o motion por cima. Envio com barra de progresso. */
export function Gravados({ projeto, recarregar }: { projeto: Projeto; recarregar: () => void }) {
  const entrada = useRef<HTMLInputElement>(null);
  const [envio, setEnvio] = useState<{ nome: string; pct: number }>();
  const [erro, setErro] = useState("");

  const enviar = (f: File) =>
    new Promise<void>((ok) => {
      setErro("");
      setEnvio({ nome: f.name, pct: 0 });
      const x = new XMLHttpRequest();
      x.open("POST", `/api/projetos/${projeto.id}/videos?nome=${encodeURIComponent(f.name)}`);
      x.setRequestHeader("Content-Type", "application/octet-stream");
      x.upload.onprogress = (e) => e.lengthComputable && setEnvio({ nome: f.name, pct: Math.round((e.loaded / e.total) * 100) });
      x.onload = () => {
        if (x.status >= 400) setErro(JSON.parse(x.responseText || "{}").erro ?? "O vídeo não foi enviado.");
        setEnvio(undefined);
        recarregar();
        ok();
      };
      x.onerror = () => {
        setErro("O vídeo não foi enviado. Confira o arquivo e tente de novo.");
        setEnvio(undefined);
        ok();
      };
      x.send(f);
    });
  const apagar = async (nome: string) => {
    if (!confirm(`Tirar ${nome} deste vídeo?`)) return;
    await api(`/projetos/${projeto.id}/videos/${encodeURIComponent(nome)}`, "DELETE").catch((e) => setErro((e as Error).message));
    recarregar();
  };

  return (
    <section className="cartao gravados" aria-labelledby="t-gravados">
      <div className="gravados-cab">
        <span id="t-gravados"><Film size={18} aria-hidden="true" /> <b>Seus vídeos gravados</b> <small>opcional</small></span>
        <button type="button" className="contorno" disabled={!!envio} onClick={() => entrada.current?.click()}><Upload size={16} /> Enviar vídeo</button>
      </div>
      <input ref={entrada} type="file" accept="video/mp4,video/quicktime,video/webm,.m4v" className="oculto" tabIndex={-1}
        onChange={async (e) => { for (const f of Array.from(e.target.files ?? [])) await enviar(f); e.target.value = ""; }} multiple />
      {!projeto.videos.length && !envio && <p className="sub">Gravou um vídeo falando? Envie aqui: a IA corta as pausas e os erros e coloca legendas, títulos e a marca por cima. A voz usada é a do seu vídeo.</p>}
      {projeto.videos.map((v) => (
        <div key={v.arquivo} className="gravado">
          <Film size={16} aria-hidden="true" />
          <span><b>{v.arquivo}</b><small>{mmss(v.segundos)} · {v.fala ? `${v.fala.length} frases entendidas` : "fala não transcrita: baixe o modelo de voz no microfone"}</small></span>
          <button className="icone-btn" aria-label={`Tirar ${v.arquivo}`} onClick={() => void apagar(v.arquivo)}><Trash2 size={16} /></button>
        </div>
      ))}
      {envio && (
        <div className="gravado" role="status">
          <LoaderCircle size={16} className="girando" />
          <span><b>{envio.nome}</b><small>{envio.pct < 100 ? `Enviando ${envio.pct}%` : "Ouvindo o vídeo para achar os cortes…"}</small></span>
        </div>
      )}
      {erro && <p className="erro" role="alert">{erro}</p>}
    </section>
  );
}
