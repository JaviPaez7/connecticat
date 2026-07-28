# ---------- Etapa 1: compilar ----------
# Antes la compilacion se hacia A MANO en el VPS (`npm run build`) y esta imagen
# solo empaquetaba el dist/ y generated/ resultantes. Eso impedia construir en
# GitHub Actions: ambas carpetas estan en .gitignore, asi que no viajan con el
# repo y el build fallaba con "/generated: not found".
FROM node:22-bookworm-slim AS builder

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# DATABASE_URL de relleno: `prisma generate` no toca la base de datos, pero el
# cliente exige que la variable exista. En ejecucion la sobreescribe el compose.
ENV DATABASE_URL="postgresql://connecticat:connecticat@db:5432/connecticat?schema=public"

# El postinstall de este paquete ejecuta `prisma generate`, asi que el esquema
# tiene que estar presente ANTES del npm ci (si no: "Could not find schema").
COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npm ci

COPY . .
# npm run build == prisma generate && astro build -> produce generated/ y dist/
RUN npm run build

# ---------- Etapa 2: ejecucion ----------
# Identica a la imagen que corria hasta ahora; lo unico que cambia es que dist/
# y generated/ vienen de la etapa anterior en vez del disco del VPS.
FROM node:22-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4321
ENV DATABASE_URL="postgresql://connecticat:connecticat@db:5432/connecticat?schema=public"
ENV UPLOADS_DIR=/app/uploads

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/generated ./generated
COPY docker-entrypoint.sh ./docker-entrypoint.sh
COPY prisma/create-users.ts ./prisma/create-users.ts
COPY prisma/seed.ts ./prisma/seed.ts

RUN chmod +x ./docker-entrypoint.sh \
  && npx prisma generate \
  && mkdir -p /app/uploads

EXPOSE 4321
CMD ["./docker-entrypoint.sh"]
