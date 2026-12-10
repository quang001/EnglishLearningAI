export const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || 'http://localhost:5100/api/admin';
export const ADMIN_HEALTH_URL = ADMIN_API_URL.replace(/\/api\/admin\/?$/, '/health');

const ACCESS_KEY = 'adminAccessToken';
const REFRESH_KEY = 'adminRefreshToken';
const USER_KEY = 'adminUser';

let refreshPromise = null;

async function readBody(response) {
  const text = await response.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

function buildHeaders(options, token) {
  const isFormData = options.body instanceof FormData;
  return {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };
}

function isAuthPath(path) {
  return path.startsWith('/auth/login') || path.startsWith('/auth/refresh');
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function storeSession(session) {
  localStorage.setItem(ACCESS_KEY, session.accessToken);
  localStorage.setItem(REFRESH_KEY, session.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) throw new Error('Refresh token is missing');

  if (!refreshPromise) {
    refreshPromise = fetch(`${ADMIN_API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    })
      .then(async (response) => {
        const body = await readBody(response);
        if (!response.ok || !body.accessToken) {
          throw new Error(body.message || 'Session expired');
        }

        localStorage.setItem(ACCESS_KEY, body.accessToken);
        return body.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

async function sendRequest(path, options, token) {
  return fetch(`${ADMIN_API_URL}${path}`, {
    ...options,
    headers: buildHeaders(options, token)
  });
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem(ACCESS_KEY);
  const response = await sendRequest(path, options, token);

  if (!response.ok) {
    const body = await readBody(response);

    if (response.status === 401 && !isAuthPath(path) && !options.skipAuthRefresh) {
      try {
        const nextToken = await refreshAccessToken();
        const retryResponse = await sendRequest(path, options, nextToken);
        const retryBody = await readBody(retryResponse);

        if (!retryResponse.ok) {
          throw new Error(retryBody.message || 'API request failed');
        }

        return retryBody;
      } catch (error) {
        clearSession();
        window.dispatchEvent(new CustomEvent('admin:expired'));
        throw error;
      }
    }

    throw new Error(body.message || 'API request failed');
  }

  return readBody(response);
}

export async function loginAdmin(email, password) {
  const session = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  storeSession(session);
  return session.user;
}

export async function logoutAdmin() {
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
      skipAuthRefresh: true
    });
  } catch {
    // Local logout should still finish if the token is already invalid.
  } finally {
    clearSession();
  }
}
