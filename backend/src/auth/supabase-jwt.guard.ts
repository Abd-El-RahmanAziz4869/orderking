import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { SupabaseAuthService } from './supabase-auth.service';

/**
 * Strict JWT guard. Use on any endpoint that requires an authenticated user.
 * Attaches the decoded user to `req.user`.
 */
@Injectable()
export class SupabaseJwtGuard implements CanActivate {
  constructor(private readonly auth: SupabaseAuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const token = extractBearerToken(req);
    if (!token) throw new UnauthorizedException('Missing bearer token');

    req.user = await this.auth.verify(token);
    return true;
  }
}

/**
 * Optional JWT guard. Always allows the request through, but if a valid
 * Authorization header is present it attaches `req.user`.
 */
@Injectable()
export class OptionalSupabaseJwtGuard implements CanActivate {
  constructor(private readonly auth: SupabaseAuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const token = extractBearerToken(req);
    const user = await this.auth.tryVerify(token);
    if (user) req.user = user;
    return true;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const [scheme, value] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !value) return null;
  return value.trim();
}
