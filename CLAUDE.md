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
11. Direções dos estilos premium ficam em `licencas/premium.json` e só saem do servidor para quem comprou o pacote. Nunca no catálogo público (`site/estilos/estilos.json`).

## Convenções

- Textos da interface em português do Brasil, frases curtas, sem "por favor" e sem exclamação.
- Visual: seguir os desenhos de `Fusemotion-Assets-4K` (fundo #070809, painéis lisos, lima #C6FF00, Inter e Geist Mono, ícones Lucide). Nada do vidro e das órbitas do Fuseco.
- Logo: só a oficial, recortada do PNG do dono (`web/src/assets/logo.png`, `site/img/logo.png`, `build/icon.*`). Nunca redesenhar em SVG nem escrever o nome com fonte.
- `src/motores/` (Claude, Codex e Antigravity), `src/transcricao.ts`, `src/nuvem.ts` e `web/src/gravador.ts` são cópias do Fuseco: ao corrigir algo lá, trazer para cá também.
- Após implementar e validar, commit e push. Nunca commitar `data/`, chaves ou `.env`.
- Instalador só pelo GitHub Actions (tag `v*`), não gerar local.
