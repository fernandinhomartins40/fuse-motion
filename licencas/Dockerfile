# Contexto: a raiz do repositório (docker build -f licencas/Dockerfile .)
FROM node:24-alpine
WORKDIR /app
COPY licencas/banco.mjs licencas/compra.mjs licencas/convite.mjs licencas/iniciar.mjs licencas/painel.html licencas/passe.mjs licencas/premium.json licencas/servidor.mjs licencas/vendas.mjs ./
COPY site /app/site
RUN mkdir /dados && chown node /dados
ENV LICENCAS_BANCO=/dados/licencas.db SITE=/app/site PORTA=8787
VOLUME /dados
EXPOSE 8787
USER node
CMD ["node", "iniciar.mjs"]
