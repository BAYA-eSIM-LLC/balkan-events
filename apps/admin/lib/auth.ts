function csrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const item = document.cookie.split('; ').find((value) => value.startsWith('be_admin_csrf='));
  return item ? decodeURIComponent(item.slice('be_admin_csrf='.length)) : null;
}

export function clearTokens() {
  // Session tokens are HttpOnly cookies and cannot be read or cleared by JavaScript.
  // The server clears them through the logout endpoint or after refresh failure.
}

export async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = csrfToken();
    if (csrf) headers.set('X-CSRF-Token', csrf);
  }

  const normalizedPath = path.startsWith('/') ? path : '/' + path;
  return fetch('/api/admin' + normalizedPath, {
    ...options,
    method,
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
  });
}

/** Admin session credentials are HttpOnly; the same-origin BFF rotates refresh tokens. */
export async function logoutAdmin(): Promise<void> {
  const csrf = csrfToken();
  try {
    await fetch('/api/admin/auth/logout', {
      method: 'POST',
      headers: csrf ? { 'X-CSRF-Token': csrf } : {},
      credentials: 'same-origin',
      keepalive: true,
    });
  } catch {
    // The server-side session will expire; do not expose tokens to JavaScript.
  }
}
