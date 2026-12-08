import { errors, jwtVerify, SignJWT } from 'jose';
import { HttpException } from '../../shared/http-exception.js';

const algorithm = 'HS256';
const issuer = 'pocketjob';
const audience = 'pocketjob-api';
const type = 'at+jwt';
export const accessTokenLifetime = 15 * 60;

export function getJwtKey() {
  const key = Buffer.from(process.env.AUTH_JWT_SECRET ?? '', 'utf8');
  if (key.length < 32) {
    throw new Error('AUTH_JWT_SECRET must be at least 32 bytes');
  }
  return key;
}

export function signAccessToken({ userId, sessionId, passwordVersion, expiresAt }) {
  return new SignJWT({ ver: passwordVersion })
    .setProtectedHeader({ alg: algorithm, typ: type })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(userId)
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getJwtKey());
}

export async function verifyAccessToken(token) {
  const key = getJwtKey();
  let claims;

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: [algorithm],
      issuer,
      audience,
      typ: type,
      requiredClaims: ['exp', 'iat', 'sub', 'jti', 'ver'],
    });
    claims = payload;
  } catch (error) {
    if (!(error instanceof errors.JOSEError)) {
      throw error;
    }
    throw new HttpException(401, 'Invalid or expired access token');
  }

  if (
    typeof claims.sub !== 'string' || !claims.sub ||
    typeof claims.jti !== 'string' || !claims.jti ||
    !Number.isSafeInteger(claims.ver) || claims.ver < 0
  ) {
    throw new HttpException(401, 'Invalid or expired access token');
  }
  return claims;
}
