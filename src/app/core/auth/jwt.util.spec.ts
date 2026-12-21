import { decodeJwt, isJwtExpired } from './jwt.util';

function fakeJwt(payload: object): string {
  // Igual que un JWT real: JSON en UTF-8 y luego base64url.
  const encode = (value: object) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.firma`;
}

describe('jwt.util', () => {
  it('decodifica el payload, incluyendo acentos', () => {
    const token = fakeJwt({ data: { name: 'José Núñez' }, exp: 9999999999 });
    expect(decodeJwt<{ data: { name: string } }>(token)?.data.name).toBe('José Núñez');
  });

  it('regresa null con tokens inválidos', () => {
    expect(decodeJwt('basura')).toBeNull();
    expect(decodeJwt(null)).toBeNull();
  });

  it('detecta tokens vencidos', () => {
    expect(isJwtExpired(fakeJwt({ exp: Math.floor(Date.now() / 1000) - 60 }))).toBe(true);
    expect(isJwtExpired(fakeJwt({ exp: Math.floor(Date.now() / 1000) + 3600 }))).toBe(false);
    expect(isJwtExpired(null)).toBe(true);
  });
});
