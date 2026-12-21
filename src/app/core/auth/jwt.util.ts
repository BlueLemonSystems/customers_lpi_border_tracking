/**
 * Decodifica el payload de un JWT sin validar la firma (la valida el backend).
 * Reemplaza @auth0/angular-jwt del proyecto anterior.
 */
export function decodeJwt<T>(token: string | null | undefined): T | null {
  if (!token) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = new TextDecoder().decode(Uint8Array.from(atob(padded), (c) => c.charCodeAt(0)));
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/** true si el token no existe o ya venció (exp en segundos). */
export function isJwtExpired(token: string | null | undefined, leewaySeconds = 0): boolean {
  const payload = decodeJwt<{ exp?: number }>(token);
  if (!payload?.exp) {
    return true;
  }
  return payload.exp * 1000 <= Date.now() - leewaySeconds * 1000;
}
