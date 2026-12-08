// Cloudflare Access guard for on-demand (admin) routes.
// Access sits in front of /admin/* and adds a signed JWT header. We verify it here too, so a
// misconfigured Access policy (or a direct *.workers.dev hit) never exposes admin pages.
import { createRemoteJWKSet, jwtVerify } from 'jose';

type AccessEnv = { ACCESS_TEAM_DOMAIN?: string; ACCESS_AUD?: string };
const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

/** `identity` is the user's email, or the service token's client ID (common_name) for machine access. */
export type AccessResult = { ok: true; identity: string; service: boolean } | { ok: false; reason: string };

export async function verifyAccess(request: Request, env: AccessEnv, isDev: boolean): Promise<AccessResult> {
  if (isDev) return { ok: true, identity: 'dev@localhost', service: false };

  const team = env.ACCESS_TEAM_DOMAIN?.replace(/\/+$/, ''); // e.g. https://<team>.cloudflareaccess.com
  const aud = env.ACCESS_AUD; // Application Audience (AUD) tag from the Access app
  if (!team || !aud) return { ok: false, reason: 'Access is not configured (ACCESS_TEAM_DOMAIN / ACCESS_AUD).' };

  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return { ok: false, reason: 'Missing Access token.' };

  let jwks = jwksCache.get(team);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', team));
    jwksCache.set(team, jwks);
  }
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer: team, audience: aud });
    // Service-token JWTs carry common_name instead of email.
    if (typeof payload.email === 'string' && payload.email) return { ok: true, identity: payload.email, service: false };
    if (typeof payload.common_name === 'string' && payload.common_name) return { ok: true, identity: payload.common_name, service: true };
    return { ok: false, reason: 'Access token has no identity.' };
  } catch {
    return { ok: false, reason: 'Invalid Access token.' };
  }
}
