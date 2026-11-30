import { clearAdminTokens, getAdminAccessToken, getAdminRefreshToken, setAdminTokens } from './auth';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';
let adminRefreshPromise: Promise<string | null> | null = null;

async function refreshAdminToken(): Promise<string | null> {
  if (adminRefreshPromise) return adminRefreshPromise;
  adminRefreshPromise = (async () => {
    const refresh = getAdminRefreshToken();
    if (!refresh) return null;
    try {
      const response = await fetch(`${API}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refresh }),
      });
      if (!response.ok) return null;
      const data = await response.json();
      setAdminTokens(data.access_token, data.refresh_token);
      return data.access_token as string;
    } catch {
      return null;
    }
  })().finally(() => { adminRefreshPromise = null; });
  return adminRefreshPromise;
}

export async function adminFetch(path: string, options: RequestInit = {}) {
  const request = (token: string | null) => fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  let res = await request(getAdminAccessToken());
  if (res.status === 401) {
    const renewed = await refreshAdminToken();
    if (renewed) res = await request(renewed);
    else {
      clearAdminTokens();
      if (typeof window !== 'undefined') {
        window.location.href = '/admin/login?next=' + encodeURIComponent(window.location.pathname);
      }
      throw new Error('Admin sesija je istekla. Prijavi se ponovo.');
    }
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 404 ? 'Admin API nije dostupan' : `HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}
