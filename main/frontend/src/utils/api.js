const DEFAULT_API_URL = 'http://localhost:5000/api';

let refreshPromise = null;

function normalizeBaseUrl(value) {
  return String(value || DEFAULT_API_URL).replace(/\/+$/, '');
}

export const API_URL = normalizeBaseUrl(import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL);

function isBrowser() {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

function getStoredItem(key) {
  return isBrowser() ? localStorage.getItem(key) : null;
}

function setStoredItem(key, value) {
  if (isBrowser() && value) {
    localStorage.setItem(key, value);
  }
}

function removeStoredSession() {
  if (!isBrowser()) return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  window.dispatchEvent(new CustomEvent('auth:expired'));
}

function appendQuery(url, query) {
  if (!query || typeof query !== 'object') return url;

  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, String(item)));
      return;
    }
    params.set(key, String(value));
  });

  const queryString = params.toString();
  return queryString ? `${url}${url.includes('?') ? '&' : '?'}${queryString}` : url;
}

export function buildApiUrl(path, query) {
  const target = String(path || '');
  const url = /^https?:\/\//i.test(target)
    ? target
    : `${API_URL}${target.startsWith('/') ? target : `/${target}`}`;

  return appendQuery(url, query);
}

async function readBody(response) {
  const text = await response.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

function normalizeBody(body) {
  if (!body || body instanceof FormData || typeof body === 'string') return body;
  if (body instanceof Blob || body instanceof ArrayBuffer) return body;
  return JSON.stringify(body);
}

function buildHeaders(options, token) {
  const body = options.body;
  const isFormData = body instanceof FormData;
  const isJsonObject = body && typeof body === 'object' && !isFormData && !(body instanceof Blob) && !(body instanceof ArrayBuffer);

  return {
    ...(isJsonObject || typeof body === 'string' ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };
}

function isAuthEndpoint(path) {
  const target = String(path);
  return target.includes('/auth/login') || target.includes('/auth/register') || target.includes('/auth/refresh');
}

function createApiError(body, status) {
  const error = new Error(body.message || body.error || 'API request failed');
  error.status = status;
  Object.entries(body || {}).forEach(([key, value]) => {
    error[key] = value;
  });
  return error;
}

async function refreshAccessToken() {
  const refreshToken = getStoredItem('refreshToken');
  if (!refreshToken) {
    throw new Error('Refresh token is missing');
  }

  if (!refreshPromise) {
    refreshPromise = fetch(buildApiUrl('/auth/refresh'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    })
      .then(async (response) => {
        const body = await readBody(response);
        if (!response.ok || !body.accessToken) {
          throw new Error(body.message || 'Session expired');
        }

        setStoredItem('accessToken', body.accessToken);
        setStoredItem('refreshToken', body.refreshToken);
        return body.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

async function sendRequest(path, options, token) {
  const { query, skipAuthRefresh, ...requestOptions } = options;
  const body = normalizeBody(requestOptions.body);

  return fetch(buildApiUrl(path, query), {
    ...requestOptions,
    body,
    headers: buildHeaders({ ...requestOptions, body }, token)
  });
}

export async function apiRequest(path, options = {}) {
  const token = getStoredItem('accessToken');
  const response = await sendRequest(path, options, token);

  if (!response.ok) {
    const body = await readBody(response);

    if (response.status === 401 && !isAuthEndpoint(path) && !options.skipAuthRefresh) {
      let nextToken = '';
      try {
        nextToken = await refreshAccessToken();
      } catch {
        removeStoredSession();
        throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      }

      const retryResponse = await sendRequest(path, options, nextToken);

      if (retryResponse.ok) {
        return readBody(retryResponse);
      }

      const retryBody = await readBody(retryResponse);
      throw createApiError(retryBody, retryResponse.status);
    }

    throw createApiError(body, response.status);
  }

  return readBody(response);
}

export const api = {
  url: buildApiUrl,
  request: apiRequest,
  get(path, query, options = {}) {
    return apiRequest(path, { ...options, method: 'GET', query });
  },
  post(path, body, options = {}) {
    return apiRequest(path, { ...options, method: 'POST', body });
  },
  patch(path, body, options = {}) {
    return apiRequest(path, { ...options, method: 'PATCH', body });
  },
  put(path, body, options = {}) {
    return apiRequest(path, { ...options, method: 'PUT', body });
  },
  delete(path, options = {}) {
    return apiRequest(path, { ...options, method: 'DELETE' });
  },
  upload(path, formData, options = {}) {
    return apiRequest(path, { ...options, method: options.method || 'POST', body: formData });
  }
};
