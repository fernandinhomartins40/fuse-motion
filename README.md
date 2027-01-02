# Fusemotion

App do Windows para criar vídeos motion com IA, do estilo ao MP4. O render roda no PC do cliente, não em servidor. Visual próprio (preto, painéis lisos, verde-lima `#C6FF00`), desenhado a partir de `Fusemotion-Assets-4K`. O login do Claude e do ChatGPT é feito dentro do app (`src/contas.ts`), sem precisar de nada instalado antes, e o app guarda as chaves de voz no cofre do Windows.

- Site: https://fusemotion.com.br
- Instalador: https://github.com/fernandinhomartins40/fuse-motion/releases/latest/download/Fusemotion-Setup.exe

## Como funciona

1. **Estilo**: escolhe um estilo da galeria, com a prévia real do vídeo ao lado.
2. **Marca**: nome, site, cores, fontes, logo e imagens. As cores entram no vídeo na hora.
3. **Roteiro e voz**: uma fala por cena, pronúncia dos nomes difíceis, que conta faz o roteiro, a animação e a revisão, e a voz (ElevenLabs, OpenAI ou sem voz).
4. **Estúdio**: a voz grava as falas, a IA monta as cenas arquivo por arquivo e a prévia muda a cada arquivo salvo. Depois, ajustes por texto e o render do MP4 com o áudio masterizado.

## Peças

- `src/servidor.ts`: servidor local em 127.0.0.1:4778, com o Vite da prévia em 127.0.0.1:4779.
- `src/licenca.ts`: login da licença anual. O passe assinado fica no cofre do Windows e vale offline por até 14 dias.
- `src/motores/`: motores do Claude (Claude Agent SDK), do Codex (`codex app-server`) e do Antigravity (`agy acp`, instalado à parte pelo instalador oficial do Google).
- `src/contas.ts`: contas de IA com login próprio e a equipe (roteiro, animação, imagens e revisão).
- `src/fontes.ts`: fontes sem serifa do Google Fonts, baixadas para dentro de cada vídeo.
- `src/transcricao.ts` e `src/nuvem.ts`: ditado por voz (no PC com o Parakeet, ou pela chave da OpenAI).
- `src/marcas.ts`: marcas dos clientes (biblioteca em `<DADOS>/marcas`), aplicadas a cada vídeo novo. A tela é `web/src/Marcas.tsx`; `EditorMarca.tsx` serve ao cadastro e ao passo Marca.
- `src/gravados.ts`: vídeos gravados pelo dono: duração, fotos e fala com tempos em `videos.json`, para a IA cortar.
- `src/clipes.ts`: clipes gerados no Higgsfield (Kling 3.0) com a chave do cofre; a IA só pede em `clipes.json`.
- `web/src/Agentes.tsx`: cursores 3D dos agentes por cima da prévia (`scripts/cursores.py` desenha os PNGs).
- `src/estudio.ts`: voz, autor e revisor, com eventos ao vivo (SSE) e pedidos de permissão na tela.
- `src/render.ts`: render com o Remotion e masterização do áudio (-16 dB RMS).
- `molde/`: o vídeo base que cada projeto novo copia.
- `oficina/`: `package.json` da pasta de trabalho. No instalador, o `node_modules` dela já vai pronto (Remotion, Vite, TypeScript e o Chrome do render), e o app liga a ele por um atalho de pasta.
- `electron/main.ts`: janela do Windows. No app instalado, exige licença e cria um `node.cmd` que usa o próprio exe como Node, para os agentes.
- `licencas/`: servidor de licenças (Node 24, sem dependências, SQLite).
- `site/`: landing page e galeria de estilos (`site/estilos/`: catálogo, pacotes premium e prévias geradas por `previas/gerar.mjs`).

## Comandos

- `npm install`
- `npm run build` e depois `npm start`: abre em http://127.0.0.1:4778 (sem licença no desenvolvimento)
- `npm run dev`: refaz a tela e reinicia o servidor a cada mudança
- `npm run app`: janela do Windows (Electron)
- `npm run check` e `npm test`

No desenvolvimento, a primeira vez instala o Remotion em `data/oficina` com npm (alguns minutos).

## Publicar uma versão

Crie uma tag `v0.2.0` e envie (`git tag v0.2.0 && git push origin v0.2.0`). O GitHub Actions (`.github/workflows/instalador.yml`) testa, gera `Fusemotion-Setup.exe` e cria a Release. O site sempre aponta para a última Release.

O endereço do servidor de licenças que vai no instalador está em `package.json` (`fusemotion.licencas`).

## Site e licenças (fusemotion.com.br)

A pasta `licencas/` é um servidor só: site, login do app, compra com Pix (Asaas) e painel em https://fusemotion.com.br/painel. No painel dá para criar cliente, renovar, trocar senha, bloquear, liberar computadores e colar a chave do Asaas. O super admin é criado por um link de uso único; para gerar outro (ou se esquecer a senha): `ssh fusemotion-vps docker exec fusemotion-web-1 node convite.mjs`.

Push na `main` que mexe em `site/` ou `licencas/` publica sozinho (`.github/workflows/deploy.yml`): o GitHub monta a imagem e a VPS só baixa. Nenhum vídeo é renderizado na VPS.

Na VPS: `/opt/fusemotion` (`compose.yaml` e `.env` com `LICENCA_CHAVE_PRIVADA` e `PAINEL_VENDAS_CHAVE`, que avisa as licenças novas ao painel da Fuse Agência e à Meta (`licencas/vendas.mjs`; vazia, nada é enviado)), porta local 8390, nginx em `/etc/nginx/sites-available/fusemotion`. O deploy não atualiza os arquivos de `licencas/vps/`; ao mudar um deles, reinstale:

```
scp licencas/vps/compose.yaml fusemotion-vps:/opt/fusemotion/compose.yaml
scp licencas/vps/fusemotion-deploy fusemotion-vps:/usr/local/bin/fusemotion-deploy
scp licencas/vps/nginx.conf fusemotion-vps:/etc/nginx/sites-available/fusemotion   # depois: nginx -t && systemctl reload nginx
```

O banco fica no volume `fusemotion_dados`, com cópia diária em `copias/` (14 dias), na mesma máquina.

A chave privada fica fora do repositório (`%USERPROFILE%\.fuse-motion\licencas-privada.pem`). A pública está em `src/licenca.ts`. Trocar o par invalida todos os passes.

## Licenças de terceiros

O Remotion é gratuito para pessoas e empresas de até 3 funcionários; acima disso, pede licença de empresa. Confirmar com o Remotion o caso de vender um app que o leva dentro: https://www.remotion.dev/docs/license/faq
