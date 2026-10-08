import type { APIRoute } from 'astro';
import { z } from 'zod';
import { createSession, decoyHash, verifyPassword } from '../../../lib/auth';
import { prisma } from '../../../lib/db';
import { allowRequest, clientIp, tooManyRequests } from '../../../lib/rate-limit';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const data = schema.parse(await request.json());
    const email = data.email.toLowerCase();
    const ip = clientIp(request);
    // Por IP (muchas cuentas desde un sitio) y por email (muchos sitios contra una cuenta).
    if (!allowRequest(`login-ip:${ip}`, 20, 15 * 60_000) || !allowRequest(`login:${email}`, 10, 15 * 60_000)) {
      return tooManyRequests();
    }
    const user = await prisma.user.findUnique({
      where: { email },
      include: { catProfiles: { orderBy: { createdAt: 'asc' }, take: 1 } },
    });

    // Sin usuario se compara igualmente contra un hash señuelo: así el tiempo de
    // respuesta no delata qué emails están registrados.
    const ok = await verifyPassword(data.password, user?.passwordHash ?? (await decoyHash()));
    if (!user || !ok) {
      return Response.json({ error: 'Email o contraseña incorrectos' }, { status: 401 });
    }

    await createSession(user.id, cookies);
    if (user.catProfiles[0]) {
      cookies.set('connecticat_active_cat', user.catProfiles[0].id, {
        httpOnly: true,
        sameSite: 'lax',
        secure: import.meta.env.PROD,
        path: '/',
        maxAge: 14 * 24 * 60 * 60,
      });
    }

    return Response.json({ ok: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return Response.json({ error: 'Datos inválidos' }, { status: 400 });
    }
    console.error(err);
    return Response.json({ error: 'No se pudo iniciar sesión' }, { status: 500 });
  }
};
