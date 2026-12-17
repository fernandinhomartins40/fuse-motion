# Fusemotion

Vídeos motion feitos por IA, do estilo ao MP4. Produto separado do Fuseco (`C:\FuseDev\codefuse`), com marca e visual próprios; só reaproveita de lá os motores do Claude e do Codex. Não depende do Fuseco instalado: as contas e os logins são próprios (`src/contas.ts`). Visão geral em `README.md`.

## Regras inegociáveis (herdadas do Fuseco)

1. A conta é sempre a escolhida pelo dono em Contas e equipe ou no passo Roteiro e voz. Nunca trocar ou escolher conta sozinho.
2. Nunca ler, copiar ou registrar o conteúdo das credenciais. Login = só a existência do arquivo.
3. Chaves de voz só no cofre do Windows (`src/chaves.ts`). Nunca em arquivo, log, resposta HTTP ou prompt.
4. Servidor e prévia só em 127.0.0.1. Toda rota que age confere Host e Origin (`src/origem.ts`).
5. Vídeos sem fonte com serifa: só as sem serifa do Google Fonts (`src/fontes.ts` filtra o catálogo).
6. A chave privada das licenças (`%USERPROFILE%\.fuse-motion\licencas-privada.pem`) nunca entra no repositório, em log ou em prompt. O passe da licença só no cofre do Windows.
7. Desktop: o render roda no PC do cliente. Nada de mover render para servidor.
8. O dono não vê código: prévia, cursores e conversa mostram só o visual e frases simples. Código só no botão de detalhes.
9. Chave de serviço (ElevenLabs, OpenAI, Higgsfield) só no cofre; o Fusemotion faz a chamada e entrega o arquivo pronto. A IA nunca recebe chave, nem por MCP.
10. Imagens geradas só pelo papel Imagens (conta do ChatGPT): PNG, qualidade alta, sem fundo, em `public/imagens`. O resto é feito com código.
11. Direções e animações dos estilos premium ficam em `licencas/premium.json` e só saem do servidor para quem comprou o pacote. Nunca nos arquivos públicos (`site/estilos/estilos.json` e `codigo.json`).

## Como a IA chega num vídeo bom (`src/estudio.ts`, `src/referencia.ts`)

- O estilo vai para a IA como exemplo, não só como texto: `src/estilo/referencia.tsx` (a animação real da galeria, separada por `previas/extrair.mjs`), `estilo/quadro-N.jpg` (fotos do vídeo da galeria) e `molde/src/motion.tsx` (a biblioteca de movimento, ligada às cores, fontes e logo do cliente). Mexeu em `previas/src`: rodar `previas/extrair.mjs`.
- Ela cria cada cena completa numa gravação só. Quem faz a cena "nascer" na tela é o app (`molde/previa.tsx?montar` e `web/src/Agentes.tsx`), depois de pronta: pedir peça por peça à IA gastava o limite da conta e piorava o resultado.
- No fim o app fotografa as cenas (`oficina/fotos.mjs`) e ela olha as fotos e conserta. Nunca dar um vídeo por pronto sem essa etapa.
- O que o dono deu (ideia, regras, logo, imagens) tem de estar no pedido, com o nome de cada arquivo. Nada de exemplo aparece na tela como se fosse dele: `arquivosDoDono` em `src/config.ts`.
- Os conectores pessoais da conta (Drive, hospedagem) ficam desligados para a IA do app (`src/perfis.ts`).
- A IA não tem rede nem chave. Tudo que precisa de serviço de fora é o app quem faz, e a IA só escreve o pedido num arquivo: `pedido-ao-app.json` (falas, voz, nome, site; o app gera a narração) e `biblioteca/<id>.mp3` no código (o app copia o som, `src/sons.ts`). Recurso novo para a IA usar segue esse caminho, com teste do pedido chegando ao app.
- Sons: só CC0, montados por `sons/montar.mjs` (catálogo em `sons/catalogo.json`; os MP3 ficam no release `sons-v1`). Fonte nova só depois de conferir a licença na página de cada arquivo.
- No fim da geração a IA escreve `legenda.txt` (post para todas as redes: até 280 caracteres, emoji conta 2, de 3 a 5 hashtags) e o app confere (`problemasDaLegenda`).

## Convenções

- Textos da interface em português do Brasil, frases curtas, sem "por favor" e sem exclamação.
- Visual: seguir os desenhos de `Fusemotion-Assets-4K` (fundo #070809, painéis lisos, lima #C6FF00, Inter e Geist Mono, ícones Lucide). Nada do vidro e das órbitas do Fuseco.
- Logo: só a oficial, recortada do PNG do dono (`web/src/assets/logo.png`, `site/img/logo.png`, `build/icon.*`). Nunca redesenhar em SVG nem escrever o nome com fonte.
- `src/motores/` (Claude, Codex e Antigravity), `src/transcricao.ts`, `src/nuvem.ts` e `web/src/gravador.ts` são cópias do Fuseco: ao corrigir algo lá, trazer para cá também.
- Após implementar e validar, commit e push. Nunca commitar `data/`, chaves ou `.env`.
- Instalador só pelo GitHub Actions (tag `v*`), não gerar local.
