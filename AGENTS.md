# Connecticat

Red social de gatos: feed, Gatinder, foro y curiosidades. Arquitectura y diseño: `docs/PLAN.md`. Apartada de producción (comprobado el 2026-12-19): sin contenedor en la VPS, fuera de la lista de `deploy-app.sh`, y Traefik redirige `connecticat.javistudio.dev` a javistudio.dev. Los volúmenes de base de datos y uploads se conservan.

## Stack

- Astro **7** SSR (`output: 'server'`, `@astrojs/node` standalone) + React 19 islands
- Tailwind CSS **v4** (`@tailwindcss/vite`) + Framer Motion + Lucide
- PostgreSQL + Prisma **7** (client en `generated/prisma`, no en `node_modules`)
- Auth: cookies HTTP-only (`connecticat_session`) + bcrypt — **no** JWT en `localStorage`
- Validación: Zod · util `cn()` en `@/lib/utils`
- Node `>=22.12.0` · alias `@/*` → `src/*`
- Sin test runner en el repo

## Comandos

```bash
docker compose up -d          # Postgres (sin puerto host en compose)
cp .env.example .env          # DATABASE_URL local: suele ser :5433 — ajusta si publicas el puerto
npm install                   # postinstall → prisma generate
npm run db:migrate            # prisma migrate dev (solo local)
npm run db:seed
npm run dev                   # Astro :4321
npm run build                 # prisma generate && astro build
npm run db:studio
```

En contenedor/prod el entrypoint usa `prisma migrate deploy` (no `migrate dev`).

## Mapa rápido

| Área | Dónde |
|------|--------|
| Rutas | `src/pages/` (+ `api/`, `uploads/`) |
| Astro UI | `src/components/astro/` |
| Islands React | `src/components/react/` + `ui/` |
| Layouts | `src/layouts/` (BaseLayout → MainLayout) |
| Auth/DB | `src/lib/auth.ts`, `src/lib/db.ts` |
| Prisma | `prisma/` · seed `prisma/seed.ts` |
| Curiosidades (MD) | `src/content/curiosidades/` · `content.config.ts` |
| Design tokens | `src/styles/global.css` (“Sunrise Whiskers”) |

Rutas clave: `/` · `/feed` · `/gatinder` · `/curiosidades` · `/foro` · `/auth/*` · `/perfil` · `/gato/[id]`

## No negociables

1. Sesiones HTTP-only en BD (`getSession` / `requireUser` / `requireActiveCat`). Nunca JWT en `localStorage`.
2. Un solo Prisma client: `src/lib/db.ts`. Import desde `generated/prisma/client`.
3. Zod en APIs, formularios y content collections.
4. Islands: `client:load` solo en UI crítica; preferir `client:visible` / `client:idle`.
5. UI en español (`lang="es"`, `locale: 'es-ES'`).
6. Curiosidades: categorías `alimentacion | comportamiento | salud | absurdas`. Página `[...slug]` es SSG (`prerender = true`) — sin cookies de sesión ahí.
7. Uploads: máx 6MB; jpeg/png/webp/gif. Dev → `public/uploads`; prod → `UPLOADS_DIR` + ruta `/uploads/[...path]`.
8. Prod: `AUTH_SECRET` obligatorio en compose. Deploy: GHCR + Traefik (`public-edge`). No excluir `src/` del build Docker.
9. Diseño: Fredoka + Nunito, tokens coral/mint/apricot. Evitar clichés purple-gradient / cream+terracotta / broadsheet.
10. Commits y push a `main` sin pedir confirmación (decisión de Javi, octubre de 2026). Pregunta antes de lo destructivo o irreversible: borrar datos, tocar volúmenes o DNS, reescribir historial.

## Demo seed

Usuarios `luna@` / `michi@` / `nala@` / `olive@` + `@connecticat.dev` · password `miau1234`.
