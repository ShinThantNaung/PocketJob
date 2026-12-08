import rateLimit from 'express-rate-limit';
import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';
import { publicUserFields } from './auth.service.js';
import { verifyAccessToken } from './auth.tokens.js';

export async function requireSession(req, res, next) {
  const token = /^Bearer +([\w-]+\.[\w-]+\.[\w-]+)$/i.exec(req.get('Authorization') ?? '')?.[1];

  if (!token) {
    res.set('WWW-Authenticate', 'Bearer');
    throw new HttpException(401, 'A Bearer access token is required');
  }

  let claims;
  try {
    claims = await verifyAccessToken(token);
  } catch (error) {
    if (error instanceof HttpException && error.status === 401) {
      res.set('WWW-Authenticate', 'Bearer error="invalid_token"');
    }
    throw error;
  }

  const session = await getPrisma().authSession.findFirst({
    where: {
      id: claims.jti,
      userId: claims.sub,
      expiresAt: { gt: new Date() },
      user: { passwordVersion: claims.ver },
    },
    select: { id: true, user: { select: publicUserFields } },
  });

  if (!session) {
    res.set('WWW-Authenticate', 'Bearer error="invalid_token"');
    throw new HttpException(401, 'Invalid or expired access token');
  }

  req.auth = { user: session.user, sessionId: session.id, passwordVersion: claims.ver };
  next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.auth) {
      throw new HttpException(401, 'Authentication is required');
    }
    if (!roles.includes(req.auth.user.role)) {
      throw new HttpException(403, 'Your role cannot access this resource');
    }
    next();
  };
}

export function limitAuthRequests() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new HttpException(429, 'Too many attempts. Try again later.')),
  });
}
