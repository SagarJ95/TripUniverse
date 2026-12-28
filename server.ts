import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const COOKIE_NAME = 'tu_session';
const CSRF_HEADER_VALUE = 'TripUniverse';
const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days if JWT has no exp claim

// Strict server-side allowlist of upstream API endpoints (never derived from user input)
const UPSTREAM_BASE = 'https://travel-trip-site.onrender.com';
const UPSTREAM = {
  login: `${UPSTREAM_BASE}/api/ai/user/login`,
  signup: `${UPSTREAM_BASE}/api/ai/user/signup`,
  userDetails: `${UPSTREAM_BASE}/api/ai/user/userDetails`,
  userDetailsUpdate: `${UPSTREAM_BASE}/api/ai/user/UserDetailsUpdate`,
  plan: `${UPSTREAM_BASE}/api/ai/travel/plan`,
  saveTrip: `${UPSTREAM_BASE}/api/ai/travel/save_trip`,
  tripList: `${UPSTREAM_BASE}/api/ai/travel/trip_list_api`,
  tripDetails: `${UPSTREAM_BASE}/api/ai/travel/trip_list_api_based_id`,
} as const;

const TOKEN_KEYS = new Set([
  'access_token',
  'accessToken',
  'refresh_token',
  'refresh_Token',
  'refreshToken',
  'token',
  'jwt',
  'jwtToken',
  'auth_token',
  'authToken',
  'id_token',
  'idToken',
  'bearerToken',
]);

function normalizeToken(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim();
  if (!cleaned) return null;
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  cleaned = cleaned.replace(/^Bearer\s+/i, '').trim();
  if (!cleaned || cleaned.startsWith('session-')) return null;
  return cleaned;
}

function isJwtFormat(token: string | null | undefined): token is string {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  return parts.length === 3 && parts.every((part) => part.length > 0 && !/\s/.test(part));
}

function getJwtExpiryMs(token: string | null | undefined): number | null {
  if (!isJwtFormat(token)) return null;
  try {
    const payloadSegment = token.split('.')[1];
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const decoded = JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as Record<
      string,
      unknown
    >;
    if (typeof decoded.exp === 'number' && Number.isFinite(decoded.exp)) {
      return decoded.exp * 1000;
    }
    return null;
  } catch {
    return null;
  }
}

function isJwtExpired(token: string | null | undefined): boolean {
  if (!isJwtFormat(token)) return true;
  const expiryMs = getJwtExpiryMs(token);
  if (expiryMs === null) return false;
  return Date.now() >= expiryMs;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function buildCookieHeader(value: string, maxAgeSeconds: number): string {
  return `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`;
}

function setSessionCookie(res: Response, token: string): number | null {
  const expiryMs = getJwtExpiryMs(token);
  const maxAgeSeconds =
    expiryMs !== null
      ? Math.max(0, Math.floor((expiryMs - Date.now()) / 1000))
      : DEFAULT_MAX_AGE_SECONDS;
  res.setHeader('Set-Cookie', buildCookieHeader(token, maxAgeSeconds));
  return expiryMs;
}

function clearSessionCookie(res: Response): void {
  res.setHeader('Set-Cookie', buildCookieHeader('', 0));
}

function extractToken(data: Record<string, unknown>, headers: Headers): string | null {
  const candidates: unknown[] = [
    headers.get('authorization'),
    headers.get('x-auth-token'),
    headers.get('x-access-token'),
    headers.get('token'),
  ];

  if (Array.isArray(data.data) && data.data[0] && typeof data.data[0] === 'object') {
    const first = data.data[0] as Record<string, unknown>;
    if (first.token && typeof first.token === 'object') {
      const tokenObj = first.token as Record<string, unknown>;
      candidates.push(
        tokenObj.access_token,
        tokenObj.accessToken,
        tokenObj.token,
        tokenObj.jwt,
      );
    }
    candidates.push(first.access_token, first.accessToken, first.token, first.jwt);
  }

  const seen = new Set<unknown>();
  const walk = (node: unknown, depth: number) => {
    if (!node || depth > 5 || seen.has(node)) return;
    if (typeof node === 'object') {
      seen.add(node);
      if (Array.isArray(node)) {
        for (const item of node.slice(0, 3)) walk(item, depth + 1);
        return;
      }
      const obj = node as Record<string, unknown>;
      for (const [key, val] of Object.entries(obj)) {
        if (TOKEN_KEYS.has(key)) {
          if (typeof val === 'string') candidates.push(val);
          else if (val && typeof val === 'object') walk(val, depth + 1);
        }
      }
      for (const [key, val] of Object.entries(obj)) {
        if (!TOKEN_KEYS.has(key) && val && typeof val === 'object') {
          walk(val, depth + 1);
        }
      }
    }
  };
  walk(data, 0);

  const normalized = candidates
    .map((val) => normalizeToken(val))
    .filter((val): val is string => Boolean(val));

  return normalized.find((val) => isJwtFormat(val)) ?? normalized[0] ?? null;
}

function extractUserFromPayload(
  data: Record<string, unknown>,
  fallback: {
    firstName?: string;
    lastName?: string;
    email?: string;
    mobile?: string;
    countryCode?: string;
  },
) {
  const nestedData = Array.isArray(data.data)
    ? data.data[0] && typeof data.data[0] === 'object'
      ? (data.data[0] as Record<string, unknown>)
      : null
    : data.data && typeof data.data === 'object'
      ? (data.data as Record<string, unknown>)
      : null;
  const userObj =
    data.user && typeof data.user === 'object'
      ? (data.user as Record<string, unknown>)
      : nestedData?.user && typeof nestedData.user === 'object'
        ? (nestedData.user as Record<string, unknown>)
        : nestedData ?? data;

  const id =
    typeof userObj.id === 'string' || typeof userObj.id === 'number'
      ? userObj.id
      : typeof userObj._id === 'string'
        ? userObj._id
        : undefined;

  return {
    id,
    firstName:
      typeof userObj.first_name === 'string'
        ? userObj.first_name
        : typeof userObj.firstName === 'string'
          ? userObj.firstName
          : fallback.firstName || 'Traveler',
    lastName:
      typeof userObj.last_name === 'string'
        ? userObj.last_name
        : typeof userObj.lastName === 'string'
          ? userObj.lastName
          : fallback.lastName || '',
    email: typeof userObj.email === 'string' ? userObj.email : fallback.email || '',
    mobile:
      typeof userObj.mobile === 'string' || typeof userObj.mobile === 'number'
        ? String(userObj.mobile)
        : fallback.mobile || '',
    countryCode: fallback.countryCode || '+91',
  };
}

function extractMessage(data: unknown, rawText: string, fallback: string): string {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    if (obj.error && typeof obj.error === 'object') {
      const errObj = obj.error as Record<string, unknown>;
      if (typeof errObj.message === 'string' && errObj.message.trim()) {
        return errObj.message;
      }
    }
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
    if (typeof obj.msg === 'string' && obj.msg.trim()) return obj.msg;
    if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
    if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
    if (Array.isArray(obj.errors) && obj.errors.length > 0) {
      const joined = obj.errors
        .map((e) => {
          if (typeof e === 'string') return e;
          if (e && typeof e === 'object') {
            const item = e as Record<string, unknown>;
            const field = typeof item.field === 'string' ? item.field : '';
            const msg = typeof item.message === 'string' ? item.message : '';
            return field && msg ? `${field}: ${msg}` : msg || field;
          }
          return '';
        })
        .filter(Boolean)
        .join(', ');
      if (joined) return joined;
    }
  }
  const clean = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean) return clean.slice(0, 180);
  return fallback;
}

function isLogicalFailure(data: Record<string, unknown> | null): boolean {
  if (!data) return false;
  if (data.success === false || data.status === false) return true;
  if (typeof data.status === 'string' && data.status.toLowerCase() === 'error') return true;
  return false;
}

function isAuthErrorResponse(status: number, data: Record<string, unknown> | null, rawText: string): boolean {
  if (status === 401 || status === 403) return true;
  const msg = extractMessage(data, rawText, '');
  return /jwt|token|expir|invalid token|unauthori[sz]ed/i.test(msg);
}

function isRouteMismatch(status: number, data: Record<string, unknown> | null, rawText: string): boolean {
  if (status === 405) return true;
  if (status !== 404) return false;
  const errObj =
    data?.error && typeof data.error === 'object'
      ? (data.error as Record<string, unknown>)
      : null;
  if (errObj?.code === 'ROUTE_NOT_FOUND') return true;
  return /Cannot\s+(GET|POST|PUT|PATCH)\s+/i.test(rawText) || /Route not found/i.test(rawText);
}

async function parseUpstreamResponse(response: globalThis.Response) {
  const rawText = await response.text();
  let parsed: unknown = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }
  const json =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  return { status: response.status, ok: response.ok, headers: response.headers, rawText, parsed, json };
}

function verifyCsrf(req: Request, res: Response, next: NextFunction): void {
  const customHeader = req.get('x-requested-with');
  if (customHeader === CSRF_HEADER_VALUE) {
    next();
    return;
  }
  const origin = req.get('origin');
  const forwardedHost = req.get('x-forwarded-host') || req.get('host') || '';
  if (origin && forwardedHost) {
    try {
      const originHost = new URL(origin).host;
      const expectedHost = forwardedHost.split(',')[0].trim();
      if (originHost === expectedHost) {
        next();
        return;
      }
    } catch {
      // Fall through to reject
    }
  }
  res.status(403).json({
    success: false,
    message: 'Request blocked by CSRF protection.',
  });
}

function getSessionToken(req: Request): string | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = normalizeToken(cookies[COOKIE_NAME]);
  if (!isJwtFormat(token) || isJwtExpired(token)) return null;
  return token;
}

function requireAuthCookie(req: Request, res: Response): string | null {
  const token = getSessionToken(req);
  if (!token) {
    clearSessionCookie(res);
    res.status(401).json({
      success: false,
      message: 'Session expired. Please log in again.',
    });
    return null;
  }
  return token;
}

function sendUpstreamResult(
  res: Response,
  attempt: Awaited<ReturnType<typeof parseUpstreamResponse>>,
  fallbackError: string,
): void {
  if ((!attempt.ok || isLogicalFailure(attempt.json)) && isAuthErrorResponse(attempt.status, attempt.json, attempt.rawText)) {
    clearSessionCookie(res);
    res.status(401).json({
      success: false,
      message: 'Session expired. Please log in again.',
    });
    return;
  }
  if (attempt.parsed !== null) {
    res.status(attempt.status).json(attempt.parsed);
    return;
  }
  res.status(attempt.status || 502).json({
    success: attempt.ok,
    message: extractMessage(null, attempt.rawText, fallbackError),
  });
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '5mb' }));

  // Ensure auth/API responses are never cached by browsers or proxies
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // ---- Auth Endpoints (HttpOnly Cookie Session) ----

  app.get('/api/auth/session', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const rawToken = normalizeToken(cookies[COOKIE_NAME]);
    if (!rawToken || !isJwtFormat(rawToken) || isJwtExpired(rawToken)) {
      if (rawToken) clearSessionCookie(res);
      res.json({ authenticated: false, expiresAt: null });
      return;
    }
    res.json({
      authenticated: true,
      expiresAt: getJwtExpiryMs(rawToken),
    });
  });

  app.post('/api/auth/login', verifyCsrf, async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    try {
      const upstream = await parseUpstreamResponse(
        await fetch(UPSTREAM.login, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ email, password }),
        }),
      );

      if (!upstream.ok || isLogicalFailure(upstream.json)) {
        res.status(upstream.status || 401).json({
          success: false,
          message: extractMessage(upstream.json, upstream.rawText, 'Invalid email or password.'),
        });
        return;
      }

      const token = extractToken(upstream.json ?? {}, upstream.headers);
      if (!token || !isJwtFormat(token)) {
        res.status(502).json({
          success: false,
          message: 'Login succeeded, but the server did not return a valid JWT token.',
        });
        return;
      }

      const expiresAt = setSessionCookie(res, token);
      const user = extractUserFromPayload(upstream.json ?? {}, { email });

      // Never return the raw JWT token in the response body
      res.json({
        success: true,
        message: extractMessage(upstream.json, upstream.rawText, 'Signed in successfully.'),
        user,
        expiresAt,
      });
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to reach login server.',
      });
    }
  });

  app.post('/api/auth/signup', verifyCsrf, async (req, res) => {
    const first_name = typeof req.body?.first_name === 'string' ? req.body.first_name.trim() : '';
    const last_name = typeof req.body?.last_name === 'string' ? req.body.last_name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const mobile = typeof req.body?.mobile === 'string' ? req.body.mobile.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirm_password =
      typeof req.body?.confirm_password === 'string' ? req.body.confirm_password : '';
    const countryCode = typeof req.body?.countryCode === 'string' ? req.body.countryCode : '+91';

    try {
      const upstream = await parseUpstreamResponse(
        await fetch(UPSTREAM.signup, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            first_name,
            last_name,
            email,
            mobile,
            password,
            confirm_password,
          }),
        }),
      );

      if (!upstream.ok || isLogicalFailure(upstream.json)) {
        res.status(upstream.status || 400).json({
          success: false,
          message: extractMessage(
            upstream.json,
            upstream.rawText,
            `Signup failed (${upstream.status || 'Error'}). Please check your details.`,
          ),
        });
        return;
      }

      const token = extractToken(upstream.json ?? {}, upstream.headers);
      const hasSession = Boolean(token && isJwtFormat(token));
      const expiresAt = hasSession && token ? setSessionCookie(res, token) : null;
      const user = extractUserFromPayload(upstream.json ?? {}, {
        firstName: first_name,
        lastName: last_name,
        email,
        mobile,
        countryCode,
      });

      res.json({
        success: true,
        hasSession,
        expiresAt,
        message: extractMessage(upstream.json, upstream.rawText, 'Account created successfully.'),
        user,
      });
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to reach signup server.',
      });
    }
  });

  app.post('/api/auth/logout', verifyCsrf, (_req, res) => {
    clearSessionCookie(res);
    res.json({ success: true, message: 'Signed out successfully.' });
  });

  // ---- Protected User Profile Endpoints ----

  app.get('/api/user/details', async (req, res) => {
    const token = requireAuthCookie(req, res);
    if (!token) return;

    try {
      let attempt = await parseUpstreamResponse(
        await fetch(UPSTREAM.userDetails, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
      );
      if (isRouteMismatch(attempt.status, attempt.json, attempt.rawText)) {
        const postAttempt = await parseUpstreamResponse(
          await fetch(UPSTREAM.userDetails, {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }),
        );
        if (!isRouteMismatch(postAttempt.status, postAttempt.json, postAttempt.rawText)) {
          attempt = postAttempt;
        }
      }
      sendUpstreamResult(res, attempt, 'Failed to fetch user details.');
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to fetch user details.',
      });
    }
  });

  app.post('/api/user/details/update', verifyCsrf, async (req, res) => {
    const token = requireAuthCookie(req, res);
    if (!token) return;

    const payload = {
      first_name: typeof req.body?.first_name === 'string' ? req.body.first_name.trim() : '',
      last_name: typeof req.body?.last_name === 'string' ? req.body.last_name.trim() : '',
      email: typeof req.body?.email === 'string' ? req.body.email.trim() : '',
      mobile: typeof req.body?.mobile === 'string' ? req.body.mobile.trim() : '',
    };

    try {
      const sendWithMethod = async (method: 'POST' | 'PUT' | 'PATCH') =>
        parseUpstreamResponse(
          await fetch(UPSTREAM.userDetailsUpdate, {
            method,
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }),
        );

      let attempt = await sendWithMethod('POST');
      if (isRouteMismatch(attempt.status, attempt.json, attempt.rawText)) {
        const putAttempt = await sendWithMethod('PUT');
        if (!isRouteMismatch(putAttempt.status, putAttempt.json, putAttempt.rawText)) {
          attempt = putAttempt;
        } else {
          const patchAttempt = await sendWithMethod('PATCH');
          if (!isRouteMismatch(patchAttempt.status, patchAttempt.json, patchAttempt.rawText)) {
            attempt = patchAttempt;
          }
        }
      }
      sendUpstreamResult(res, attempt, 'Failed to update user details.');
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to update user details.',
      });
    }
  });

  // ---- Protected Travel Endpoints ----

  app.post('/api/travel/plan', verifyCsrf, async (req, res) => {
    const token = requireAuthCookie(req, res);
    if (!token) return;

    try {
      const attempt = await parseUpstreamResponse(
        await fetch(UPSTREAM.plan, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(req.body ?? {}),
        }),
      );
      sendUpstreamResult(res, attempt, 'Trip planning failed.');
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to reach travel planning server.',
      });
    }
  });

  app.post('/api/travel/save_trip', verifyCsrf, async (req, res) => {
    const token = requireAuthCookie(req, res);
    if (!token) return;

    try {
      const attempt = await parseUpstreamResponse(
        await fetch(UPSTREAM.saveTrip, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(req.body ?? {}),
        }),
      );
      sendUpstreamResult(res, attempt, 'Save trip failed.');
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to reach save trip server.',
      });
    }
  });

  app.get('/api/travel/trips', async (req, res) => {
    const token = requireAuthCookie(req, res);
    if (!token) return;

    try {
      const attempt = await parseUpstreamResponse(
        await fetch(UPSTREAM.tripList, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
      );
      sendUpstreamResult(res, attempt, 'Failed to load trips.');
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to reach trips server.',
      });
    }
  });

  app.post('/api/travel/trip_details', verifyCsrf, async (req, res) => {
    const token = requireAuthCookie(req, res);
    if (!token) return;

    const rawId = req.body?.id;
    const numericId =
      typeof rawId === 'number'
        ? rawId
        : typeof rawId === 'string' && /^\d+$/.test(rawId.trim())
          ? Number(rawId.trim())
          : rawId;

    try {
      let attempt = await parseUpstreamResponse(
        await fetch(UPSTREAM.tripDetails, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id: numericId }),
        }),
      );

      if (isRouteMismatch(attempt.status, attempt.json, attempt.rawText)) {
        const queryAttempt = await parseUpstreamResponse(
          await fetch(`${UPSTREAM.tripDetails}?id=${encodeURIComponent(String(numericId ?? ''))}`, {
            method: 'GET',
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }),
        );
        if (!isRouteMismatch(queryAttempt.status, queryAttempt.json, queryAttempt.rawText)) {
          attempt = queryAttempt;
        } else {
          const pathAttempt = await parseUpstreamResponse(
            await fetch(`${UPSTREAM.tripDetails}/${encodeURIComponent(String(numericId ?? ''))}`, {
              method: 'GET',
              headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
              },
            }),
          );
          if (!isRouteMismatch(pathAttempt.status, pathAttempt.json, pathAttempt.rawText)) {
            attempt = pathAttempt;
          }
        }
      }

      sendUpstreamResult(res, attempt, 'Failed to load trip details.');
    } catch (err) {
      res.status(502).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to reach trip details server.',
      });
    }
  });

  // Return JSON 404 for unknown /api/* routes instead of serving index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API route not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TripUniverse server running on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
