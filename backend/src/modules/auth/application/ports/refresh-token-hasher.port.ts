export const REFRESH_TOKEN_HASHER = Symbol('REFRESH_TOKEN_HASHER');

export interface RefreshTokenHasherPort {
  hash(token: string): string;

  coincide(token: string, hashGuardado: string): boolean;
}
