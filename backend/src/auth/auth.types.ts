export interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  role?: string;
  aud?: string | string[];
  exp?: number;
  iat?: number;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}

export interface AuthenticatedUser {
  id: string;
  email?: string;
  role?: string;
  raw: SupabaseJwtPayload;
}

declare module 'express' {
  interface Request {
    user?: AuthenticatedUser;
  }
}
