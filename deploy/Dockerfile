# Imagem da plataforma: servidor (server/) + tela montada (app/dist). Montar a partir da raiz do repositório:
#   docker compose -f deploy/docker-compose.yml build
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server/ ./
COPY app/dist/ /app/app/dist/
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:3000/api/saude || exit 1
CMD ["node", "src/index.js"]
