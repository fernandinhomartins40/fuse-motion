# Fusemotion

App do Windows para criar vídeos motion com IA, do estilo ao MP4. Produto próprio, com identidade própria (preto, painéis lisos e verde-lima `#C6FF00`, desenhada a partir de `Fusemotion-Assets-4K`). Usa as contas do Claude Code e do Codex deste PC e guarda as chaves de voz no cofre do Windows.

## Como funciona

1. **Estilo**: escolhe um dos estilos da galeria (awesome-opus-5-5-motion-design e mg-styles-15). No centro, a prévia real do vídeo.
2. **Marca**: nome, site, cores, logo, telas do app e regras. As cores entram no vídeo na hora.
3. **Roteiro e voz**: uma fala por capítulo, pronúncia dos nomes difíceis, quem monta (Codex ou Claude), quem revisa, e a voz (ElevenLabs, OpenAI ou sem voz).
4. **Estúdio**: a voz grava as falas, a IA monta as cenas arquivo por arquivo e a prévia muda a cada arquivo salvo. Depois, ajustes por texto e o render do MP4 com o áudio masterizado.

## Peças

- `src/servidor.ts`: servidor local em 127.0.0.1:4778. Sobe também o Vite da prévia em 127.0.0.1:4779.
- `src/motores/`: motores do Claude (Claude Agent SDK) e do Codex (`codex app-server`), copiados do Fuseco.
- `src/config.ts`: lê as contas do Fuseco (`%APPDATA%\codefuse\config\perfis.json`), só nome e pasta, nunca credenciais.
- `src/chaves.ts`: chaves das vozes no Gerenciador de Credenciais do Windows.
- `src/estudio.ts`: voz, autor e revisor, com eventos ao vivo (SSE) e pedidos de permissão na tela.
- `src/render.ts`: render com o Remotion e masterização do áudio (-16 dB RMS).
- `molde/`: o vídeo base (o da M2 Auto Center) que cada projeto novo copia.
- `oficina/`: `package.json` e Vite da pasta de trabalho. Um `node_modules` só para todos os vídeos.

## Comandos

- `npm install`
- `npm run build` e depois `npm start`: abre em http://127.0.0.1:4778
- `npm run dev`: refaz a tela e reinicia o servidor a cada mudança
- `npm run app`: janela do Windows (Electron)
- `npm run check` e `npm test`

Na primeira vez o app instala o Remotion na oficina (`data/oficina`, ou `%APPDATA%\fuse-motion\oficina` no app). Leva alguns minutos.

## Licenças

O Remotion pede licença paga para empresas com mais de 3 pessoas: https://www.remotion.dev/license
