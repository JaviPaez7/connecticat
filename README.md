# Connecticat

Red social para amantes de los gatos: feed tipo Catstagram, Gatinder, curiosidades y foro.

**Estado:** proyecto en pausa desde diciembre de 2026, sin demo en línea. Se puede levantar en local con los pasos de abajo.

## Módulos

1. **Auth y perfiles** — registro/login, varios gatos por usuario  
2. **Catstagram** — feed, Meows (likes), comentarios, publicación  
3. **Gatinder** — swipe, match mutuo, modal animado  
4. **Curiosidades** — artículos MD (SSG) por categoría  
5. **Purr-Foro** — hilos, respuestas y votos  

Diseño y arquitectura: [`docs/PLAN.md`](./docs/PLAN.md)

## Stack

| Capa | Tecnología |
|------|------------|
| App | Astro 7 (SSR) · React 19 islands · TypeScript |
| UI | Tailwind CSS v4 · Framer Motion · Lucide |
| BD | PostgreSQL · Prisma 7 |
| Auth | Sesiones HTTP-only (cookies) |
| Infra | Docker · Traefik · GHCR |

## Arranque local

```bash
docker compose up -d
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev                   # http://localhost:4321
```

**Demo:** `luna@connecticat.dev` / `miau1234`  
(también `michi@`, `nala@`, `olive@` con la misma contraseña)

## Scripts

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | `prisma generate` + build Astro |
| `npm run preview` | Preview del build |
| `npm run db:migrate` | Migraciones Prisma (local) |
| `npm run db:seed` | Datos demo |
| `npm run db:studio` | Prisma Studio |

## Despliegue

Imagen GHCR + Compose (Postgres + app en `:4321`) con Traefik. Ahora mismo no está desplegado. El entrypoint ejecuta `prisma migrate deploy` al arrancar.

Contexto para agentes: [`AGENTS.md`](./AGENTS.md).
