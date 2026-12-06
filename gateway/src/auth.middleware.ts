import { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

export interface JwtPayload {
  sub: string;
  email: string;
  name?: string;
  role: string;
  orderUserId?: number;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

function readToken(req: Request, secret: string): JwtPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), secret) as JwtPayload;
  } catch {
    return null;
  }
}

/** Rejects the request unless it carries a valid token. */
export function requireAuth(secret: string): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = readToken(req, secret);
    if (!user) {
      res.status(401).json({ message: 'Sign in to continue' });
      return;
    }
    (req as AuthRequest).user = user;
    next();
  };
}

/** Reads the token if there is a valid one; anonymous visitors carry on. */
export function optionalAuth(secret: string): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = readToken(req, secret);
    if (user) (req as AuthRequest).user = user;
    next();
  };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if ((req as AuthRequest).user?.role !== 'admin') {
    res.status(403).json({ message: 'Admin access required' });
    return;
  }
  next();
}
