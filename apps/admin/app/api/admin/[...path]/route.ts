import { NextRequest, NextResponse } from 'next/server';

const API_BASE = (process.env.ADMIN_API_URL || '').replace(/\/+$/, '');
const ACCESS_COOKIE = 'be_admin_access';
const REFRESH_COOKIE = 'be_admin_refresh';
const CSRF_COOKIE = 'be_admin_csrf';
const ACCESS_MAX_AGE = 30 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

function jsonNoStore(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
function cookieOptions(maxAge: number, httpOnly = true, path = '/api') {
  return { httpOnly, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' as const, path, maxAge };
}
function csrfToken() {
  return crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
}
function originAllowed(request: NextRequest) {
  return request.headers.get('origin') === request.nextUrl.origin;
}
function csrfAllowed(request: NextRequest) {
  const cookie = request.cookies.get(CSRF_COOKIE)?.value;
  const header = request.headers.get('x-csrf-token');
  return !!cookie && !!header && cookie === header;
}
function setSessionCookies(response: NextResponse, access: string, refresh: string, csrf: string) {
  response.cookies.set(ACCESS_COOKIE, access, cookieOptions(ACCESS_MAX_AGE));
  response.cookies.set(REFRESH_COOKIE, refresh, cookieOptions(REFRESH_MAX_AGE));
  // The Admin UI runs under /admin, so the readable CSRF cookie must use '/' path
  // or document.cookie on Admin pages cannot read it to set the request header.
  response.cookies.set(CSRF_COOKIE, csrf, cookieOptions(REFRESH_MAX_AGE, false, '/'));
}
function clearSessionCookies(response: NextResponse) {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, CSRF_COOKIE]) {
    response.cookies.set(name, '', { ...cookieOptions(0, name !== CSRF_COOKIE, name === CSRF_COOKIE ? '/' : '/api'), maxAge: 0 });
  }
}
async function upstream(path: string, init: RequestInit) {
  if (!API_BASE) throw new Error('ADMIN_API_URL is not configured');
  return fetch(API_BASE + path, { ...init, cache: 'no-store' });
}
async function refreshSession(refreshToken: string) {
  const response = await upstream('/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!response.ok) return null;
  return await response.json() as { access_token: string; refresh_token: string };
}

async function handle(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if (!API_BASE) return jsonNoStore({ detail: 'Admin API is not configured on this server' }, 503);
  const { path } = await context.params;
  const rawPath = '/' + path.join('/');
  const upstreamPath = path[0] === 'auth' ? '/admin' + rawPath : rawPath;
  const method = request.method.toUpperCase();
  const mutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const publicEnrollment = upstreamPath === '/admin/auth/enroll/start' || upstreamPath === '/admin/auth/enroll/verify';

  if (mutating && !originAllowed(request)) {
    return jsonNoStore({ detail: 'Origin not allowed' }, 403);
  }
  if (mutating && upstreamPath !== '/admin/auth/login' && !publicEnrollment && !csrfAllowed(request)) {
    return jsonNoStore({ detail: 'CSRF validation failed' }, 403);
  }

  if (upstreamPath === '/admin/auth/login' && method === 'POST') {
    const body = await request.text();
    const login = await upstream('/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': request.headers.get('content-type') || 'application/json' },
      body,
    });
    const data = await login.json().catch(() => ({}));
    if (!login.ok) return jsonNoStore(data, login.status);
    if (!data.access_token || !data.refresh_token) {
      return jsonNoStore({ detail: 'Invalid authentication response' }, 502);
    }
    const csrf = csrfToken();
    const response = jsonNoStore({ authenticated: true });
    setSessionCookies(response, data.access_token, data.refresh_token, csrf);
    return response;
  }

  if (upstreamPath === '/admin/auth/logout' && method === 'POST') {
    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
    if (refreshToken) {
      await upstream('/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      }).catch(() => null);
    }
    const response = jsonNoStore({ status: 'logged out' });
    clearSessionCookies(response);
    return response;
  }

  // Enrollment endpoints authenticate the administrator with email + password in the request body.
  // They must be reachable before the first MFA-backed session exists.
  if (publicEnrollment && method === 'POST') {
    const enrollmentBody = await request.arrayBuffer();
    const enrollmentResponse = await upstream(upstreamPath, {
      method: 'POST',
      headers: { 'Content-Type': request.headers.get('content-type') || 'application/json' },
      body: enrollmentBody,
    });
    const responseHeaders = new Headers();
    const responseType = enrollmentResponse.headers.get('content-type');
    if (responseType) responseHeaders.set('content-type', responseType);
    responseHeaders.set('Cache-Control', 'no-store, max-age=0');
    return new NextResponse(await enrollmentResponse.arrayBuffer(), {
      status: enrollmentResponse.status,
      headers: responseHeaders,
    });
  }

  const body = ['GET', 'HEAD'].includes(method) ? undefined : await request.arrayBuffer();
  let access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!access && refresh) {
    const rotated = await refreshSession(refresh);
    if (rotated) {
      access = rotated.access_token;
      const response = await proxyWithAccess(request, upstreamPath, access, body);
      setSessionCookies(response, rotated.access_token, rotated.refresh_token, request.cookies.get(CSRF_COOKIE)?.value || csrfToken());
      return response;
    }
  }

  if (!access) {
    const response = jsonNoStore({ detail: 'Not authenticated' }, 401);
    clearSessionCookies(response);
    return response;
  }

  let response = await proxyWithAccess(request, upstreamPath, access, body);
  if (response.status === 401 && refresh) {
    const rotated = await refreshSession(refresh);
    if (rotated) {
      response = await proxyWithAccess(request, upstreamPath, rotated.access_token, body);
      setSessionCookies(response, rotated.access_token, rotated.refresh_token, request.cookies.get(CSRF_COOKIE)?.value || csrfToken());
    } else {
      clearSessionCookies(response);
    }
  }
  return response;
}

async function proxyWithAccess(request: NextRequest, path: string, access: string, body?: ArrayBuffer) {
  const headers = new Headers();
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  headers.set('authorization', 'Bearer ' + access);
  const upstreamResponse = await upstream(path + request.nextUrl.search, {
    method: request.method,
    headers,
    body,
  });
  const responseHeaders = new Headers();
  const responseType = upstreamResponse.headers.get('content-type');
  if (responseType) responseHeaders.set('content-type', responseType);
  responseHeaders.set('Cache-Control', 'no-store, max-age=0');
  return new NextResponse(await upstreamResponse.arrayBuffer(), {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
