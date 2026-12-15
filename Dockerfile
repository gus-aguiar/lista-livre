# syntax=docker/dockerfile:1
# node:sqlite (with FTS5) requires Node 24.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
# src/tagDisplay.js importa as regras de tag do servidor.
COPY server/tags.mjs ./server/tags.mjs
RUN npm run build

FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

FROM node:24-slim
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    DATA_DIR=/data \
    QUESTIONS_PATH=/app/seed/bank.json \
    MEDIA_DIR=/app/seed/media
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY server ./server
# The question bank (data/bank.json + manifest.json + media/, ~370 MB) is NOT
# in the image: it is bind-mounted read-only at /app/seed (see compose.yaml and
# deploy/deploy.sh seed). Publishing a batch = rsync + restart, no rebuild.
# On start the store re-indexes it into /data when it changes.
RUN mkdir -p /data /app/seed && chown node:node /data
USER node
VOLUME ["/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=170s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server/index.mjs"]
