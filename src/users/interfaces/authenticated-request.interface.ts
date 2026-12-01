import type { Request } from 'express';

export interface JwtUserPayload {
  sub: number | string;
  email?: string;
}

export interface AuthenticatedRequest extends Request {
  user: JwtUserPayload;
}
