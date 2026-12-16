FROM node:24-alpine
WORKDIR /app
COPY *.mjs ./
ENV LICENCAS_BANCO=/dados/licencas.db PORTA=8787
VOLUME /dados
EXPOSE 8787
USER node
CMD ["node", "iniciar.mjs"]
