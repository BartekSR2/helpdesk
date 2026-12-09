# Obraz Docker z wersją produkcyjną aplikacji.
#   docker build -t helpdesk .
#   docker run -p 3000:3000 --env-file .env -v helpdesk-data:/app/data helpdesk

# --- etap 1: instalacja zależności i budowanie ---
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# --- etap 2: obraz uruchomieniowy (bez narzędzi deweloperskich i kodu testów) ---
FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    DATABASE_PATH=/app/data/helpdesk.db

COPY --from=build /app/package.json /app/next.config.mjs ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next

# baza SQLite w osobnym wolumenie – dane przetrwają usunięcie kontenera
RUN mkdir -p /app/data && chown -R node:node /app/data
VOLUME /app/data

# aplikacja nie działa jako root
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start"]
