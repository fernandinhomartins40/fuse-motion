# Fusemotion

App do Windows para criar vídeos motion com IA, do estilo ao MP4. O render roda no PC do cliente, não em servidor. Visual próprio (preto, painéis lisos, verde-lima `#C6FF00`), desenhado a partir de `Fusemotion-Assets-4K`. Usa as contas do Claude Code e do Codex do PC e guarda as chaves de voz no cofre do Windows.

- Site: https://fernandinhomartins40.github.io/fuse-motion/
- Instalador: https://github.com/fernandinhomartins40/fuse-motion/releases/latest/download/Fusemotion-Setup.exe

## Como funciona

1. **Estilo**: escolhe um estilo da galeria, com a prévia real do vídeo ao lado.
2. **Marca**: nome, site, cores, fontes, logo e imagens. As cores entram no vídeo na hora.
3. **Roteiro e voz**: uma fala por cena, pronúncia dos nomes difíceis, que conta faz o roteiro, a animação e a revisão, e a voz (ElevenLabs, OpenAI ou sem voz).
4. **Estúdio**: a voz grava as falas, a IA monta as cenas arquivo por arquivo e a prévia muda a cada arquivo salvo. Depois, ajustes por texto e o render do MP4 com o áudio masterizado.

## Peças

- `src/servidor.ts`: servidor local em 127.0.0.1:4778, com o Vite da prévia em 127.0.0.1:4779.
- `src/licenca.ts`: login da licença anual. O passe assinado fica no cofre do Windows e vale offline por até 14 dias.
- `src/motores/`: motores do Claude (Claude Agent SDK) e do Codex (`codex app-server`).
- `src/estudio.ts`: voz, autor e revisor, com eventos ao vivo (SSE) e pedidos de permissão na tela.
- `src/render.ts`: render com o Remotion e masterização do áudio (-16 dB RMS).
- `molde/`: o vídeo base que cada projeto novo copia.
- `oficina/`: `package.json` da pasta de trabalho. No instalador, o `node_modules` dela já vai pronto (Remotion, Vite, TypeScript e o Chrome do render), e o app liga a ele por um atalho de pasta.
- `electron/main.ts`: janela do Windows. No app instalado, exige licença e cria um `node.cmd` que usa o próprio exe como Node, para os agentes.
- `licencas/`: servidor de licenças (Node 24, sem dependências, SQLite).
- `site/`: landing page, publicada no GitHub Pages.

## Comandos

- `npm install`
- `npm run build` e depois `npm start`: abre em http://127.0.0.1:4778 (sem licença no desenvolvimento)
- `npm run dev`: refaz a tela e reinicia o servidor a cada mudança
- `npm run app`: janela do Windows (Electron)
- `npm run check` e `npm test`

No desenvolvimento, a primeira vez instala o Remotion em `data/oficina` com npm (alguns minutos).

## Publicar uma versão

Crie uma tag `v0.2.0` e envie (`git tag v0.2.0 && git push origin v0.2.0`). O GitHub Actions (`.github/workflows/instalador.yml`) testa, gera `Fusemotion-Setup.exe` e cria a Release. O site sempre aponta para a última Release.

O endereço do servidor de licenças vai no instalador pela variável do repositório `LICENCAS_URL` (Settings → Secrets and variables → Actions → Variables).

## Servidor de licenças

```
docker build -t fusemotion-licencas licencas
docker run -d --name fusemotion-licencas -p 8787:8787 -v fusemotion-licencas:/dados \
  -e LICENCA_CHAVE_PRIVADA="$(cat licencas-privada.pem)" fusemotion-licencas
```

Coloque HTTPS na frente (proxy reverso). Para liberar um cliente:

```
docker exec fusemotion-licencas node admin.mjs criar cliente@email.com SenhaDele123 365
docker exec fusemotion-licencas node admin.mjs renovar cliente@email.com 365
docker exec fusemotion-licencas node admin.mjs liberar-pcs cliente@email.com
docker exec fusemotion-licencas node admin.mjs listar
```

A chave privada fica fora do repositório (`%USERPROFILE%\.fuse-motion\licencas-privada.pem`). A pública está em `src/licenca.ts`. Trocar o par invalida todos os passes.

## Licenças de terceiros

O Remotion é gratuito para pessoas e empresas de até 3 funcionários; acima disso, pede licença de empresa (quem usa o app também conta). Confirmar com o Remotion o caso de vender um app que o leva dentro: https://www.remotion.dev/docs/license/faq
