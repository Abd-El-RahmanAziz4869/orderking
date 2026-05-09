import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { JwksClient } from 'jwks-rsa';
import type { AuthenticatedUser, SupabaseJwtPayload } from './auth.types';

/**
 * Verifies Supabase-issued JWTs.
 *
 * Supports BOTH signing schemes:
 *   - HS256 (legacy projects) → verified with SUPABASE_JWT_SECRET
 *   - ES256 / RS256 (new projects, default since 2024) → verified against the
 *     project's JWKS endpoint at /auth/v1/.well-known/jwks.json
 *
 * The algorithm is read from the token header and the matching verification
 * path is chosen automatically. Public keys are cached in-memory by the
 * jwks-rsa client to avoid a network round-trip per request.
 */
@Injectable()
export class SupabaseAuthService {
  private readonly logger = new Logger(SupabaseAuthService.name);
  private readonly hsSecret: string | null;
  private readonly jwks: JwksClient | null;

  constructor(config: ConfigService) {
    const supabaseUrl = config.get<string>('SUPABASE_URL');
    const hsSecret = config.get<string>('SUPABASE_JWT_SECRET');

    this.hsSecret = hsSecret ?? null;

    if (supabaseUrl) {
      this.jwks = new JwksClient({
        jwksUri: `${supabaseUrl.replace(/\/$/, '')}/auth/v1/.well-known/jwks.json`,
        cache: true,
        cacheMaxAge: 10 * 60 * 1000,
        rateLimit: true,
      });
    } else {
      this.jwks = null;
    }

    if (!this.hsSecret && !this.jwks) {
      this.logger.warn(
        'Neither SUPABASE_URL nor SUPABASE_JWT_SECRET set — JWT verification is disabled.',
      );
    }
  }

  async verify(token: string): Promise<AuthenticatedUser> {
    const decoded = jwt.decode(token, { complete: true });
    if (!decoded || typeof decoded === 'string') {
      throw new UnauthorizedException('Malformed token');
    }

    const alg = decoded.header.alg;
    let payload: SupabaseJwtPayload;

    try {
      if (alg === 'HS256') {
        if (!this.hsSecret) throw new Error('HS256 secret not configured');
        payload = jwt.verify(token, this.hsSecret, { algorithms: ['HS256'] }) as SupabaseJwtPayload;
      } else if (alg === 'ES256' || alg === 'RS256') {
        if (!this.jwks) throw new Error('JWKS endpoint not configured');
        const kid = decoded.header.kid;
        if (!kid) throw new Error('Token missing kid header');
        const key = await this.jwks.getSigningKey(kid);
        const publicKey = key.getPublicKey();
        payload = jwt.verify(token, publicKey, {
          algorithms: [alg],
        }) as SupabaseJwtPayload;
      } else {
        throw new Error(`Unsupported algorithm: ${alg}`);
      }
    } catch (err) {
      this.logger.debug(`JWT verification failed (alg=${alg}): ${(err as Error).message}`);
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!payload.sub) throw new UnauthorizedException('Invalid token: missing sub');

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      raw: payload,
    };
  }

  /**
   * Returns null on failure instead of throwing — used for "optional auth"
   * endpoints (e.g. placing orders as a guest).
   */
  async tryVerify(token: string | undefined | null): Promise<AuthenticatedUser | null> {
    if (!token) return null;
    try {
      return await this.verify(token);
    } catch {
      return null;
    }
  }
}
