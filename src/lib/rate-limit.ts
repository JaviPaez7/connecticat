/**
 * Límite de peticiones en memoria (ventana deslizante) por clave.
 * Basta con un único proceso Node detrás de Traefik; no se comparte entre réplicas.
 */
const buckets = new Map<string, number[]>();

/** true si la petición entra; false si la clave ya agotó su cupo. */
export function allowRequest(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => t > now - windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}

/** IP del cliente. Traefik reescribe X-Forwarded-For: el primer valor es la real. */
export function clientIp(request: Request, fallback = 'unknown'): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || fallback;
}

export function tooManyRequests() {
  return Response.json(
    { error: 'Demasiados intentos. Prueba dentro de un rato.' },
    { status: 429 },
  );
}

// Barrido periódico para que las claves viejas no se acumulen en memoria.
setInterval(() => {
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const [key, hits] of buckets) {
    if (!hits.some((t) => t > cutoff)) buckets.delete(key);
  }
}, 10 * 60 * 1000).unref();
