import { Injectable } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';

import type { RefreshTokenHasherPort } from '../../application/ports/refresh-token-hasher.port';

@Injectable()
export class Sha256RefreshTokenHasherAdapter implements RefreshTokenHasherPort {
  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  coincide(token: string, hashGuardado: string): boolean {
    if (!/^[a-f0-9]{64}$/i.test(hashGuardado)) {
      return false;
    }

    const hashCalculado = Buffer.from(this.hash(token), 'hex');
    const hashEsperado = Buffer.from(hashGuardado, 'hex');

    return timingSafeEqual(hashCalculado, hashEsperado);
  }
}
