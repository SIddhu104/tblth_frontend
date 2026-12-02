// Use the same host that opened the frontend. This lets phones on the same Wi-Fi reach the API.
const defaultApiBase = import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:5000` : window.location.origin;
const API_BASE = (import.meta.env.VITE_API_URL || defaultApiBase).replace(/\/$/, '');

let pendingRequests = 0;
const requestListeners = new Set();
let sessionExpiryTimer = null;
let scheduledSessionExpiry = 0;

function clearSessionExpiryTimer() {
  if (sessionExpiryTimer !== null) window.clearTimeout(sessionExpiryTimer);
  sessionExpiryTimer = null;
  scheduledSessionExpiry = 0;
}

function scheduleSessionExpiry(token) {
  try {
    const encodedPayload = token.split('.')[1];
    if (!encodedPayload) return;
    const base64Payload = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64Payload.padEnd(Math.ceil(base64Payload.length / 4) * 4, '=')));
    const expiresAt = Number(payload.sessionExp) * 1000;
    if (!Number.isFinite(expiresAt) || expiresAt <= 0 || expiresAt === scheduledSessionExpiry) return;

    clearSessionExpiryTimer();
    scheduledSessionExpiry = expiresAt;
    sessionExpiryTimer = window.setTimeout(() => {
      setAccessToken('');
      setCachedUser(null);
      sessionStorage.removeItem('tblthSessionUserId');
      window.location.replace('/login');
    }, Math.max(0, Math.min(expiresAt - Date.now(), 2147483647)));
  } catch {
    clearSessionExpiryTimer();
  }
}

function notifyRequestListeners() {
  requestListeners.forEach(listener => listener(pendingRequests > 0));
}

export function subscribeToApiRequests(listener) {
  requestListeners.add(listener);
  listener(pendingRequests > 0);
  return () => requestListeners.delete(listener);
}

export function getAccessToken() {
  const token = sessionStorage.getItem('tblthAccessToken') || '';
  if (token) scheduleSessionExpiry(token);
  return token;
}
export function setAccessToken(token) {
  if (token) {
    sessionStorage.setItem('tblthAccessToken', token);
    scheduleSessionExpiry(token);
  } else {
    sessionStorage.removeItem('tblthAccessToken');
    clearSessionExpiryTimer();
  }
}
export function setCachedUser(user) {
  if (user) { sessionStorage.setItem('tblthUser', JSON.stringify(user)); const id = user.id || user._id; if (id) sessionStorage.setItem('tblthSessionUserId', String(id)); }
  else sessionStorage.removeItem('tblthUser');
  window.dispatchEvent(new Event('tblth:auth-changed'));
}
export function getCachedUser() { try { return JSON.parse(sessionStorage.getItem('tblthUser') || 'null'); } catch { return null; } }
function getExpectedSessionUserId() {
  const stored = sessionStorage.getItem('tblthSessionUserId');
  if (stored) return stored;
  const user = getCachedUser();
  return user?.id || user?._id || '';
}

let refreshing = null;
async function refreshSession() {
  if (!refreshing) { const expectedUserId = getExpectedSessionUserId(); refreshing = fetch(`${API_BASE}/api/auth/refresh`, { method: 'POST', credentials: 'include', headers: expectedUserId ? { 'X-Expected-User-ID': expectedUserId } : {} })
    .then(async response => { if (!response.ok) return null; const responseData = await response.json(); const data = responseData.data || responseData; if (!data.accessToken || !data.user) throw new Error('The server returned an incomplete session response.'); setAccessToken(data.accessToken); setCachedUser(data.user); return data; })
    .finally(() => { refreshing = null; }); }
  return refreshing;
}

export async function refreshAuthSession() {
  try {
    const session = await refreshSession();
    if (!session) {
      setAccessToken('');
      setCachedUser(null);
    }
    return session;
  } catch (error) {
    setAccessToken('');
    setCachedUser(null);
    throw error;
  }
}

export async function getVerifiedAuthSession() {
  if (!getAccessToken()) return refreshAuthSession();
  const response = await apiRequest('/api/auth/me');
  const data = response.data || response;
  if (!data.user) throw new Error('The server returned an incomplete account response.');
  setCachedUser(data.user);
  return { user: data.user, accessToken: getAccessToken() };
}

export async function apiRequest(path, options = {}) {
  const { noRefresh = false, responseType = 'json', ...fetchOptions } = options;
  pendingRequests += 1;
  notifyRequestListeners();
  try {
  const send = () => {
    const isSerializedBody = typeof fetchOptions.body === 'string' || fetchOptions.body instanceof FormData || fetchOptions.body instanceof Blob;
    const body = fetchOptions.body && !isSerializedBody
      ? JSON.stringify(fetchOptions.body)
      : fetchOptions.body;
    return fetch(`${API_BASE}${path}`, {
      ...fetchOptions,
      body,
      credentials: 'include',
      headers: { ...(body && !(body instanceof FormData) && !(body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}), ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}), ...(options.headers || {}) }
    });
  };
  let response = await send();
  if (response.status === 401 && !noRefresh) {
    const session = await refreshAuthSession();
    if (session?.accessToken) response = await send();
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const validationMessages = Array.isArray(data.errors)
      ? data.errors
          .map(({ message }) => message)
          .filter((message) => typeof message === 'string' && message.trim())
      : [];
    throw new Error(
      validationMessages.length
        ? validationMessages.join(' ')
        : data.message || data.error || `Request failed (${response.status})`,
    );
  }
  return responseType === 'blob' ? response.blob() : response.json().catch(() => ({}));
  } finally {
    pendingRequests = Math.max(0, pendingRequests - 1);
    notifyRequestListeners();
  }
}
export async function signOut() {
  await apiRequest('/api/auth/logout', { method: 'POST', noRefresh: true }).catch(() => {});
  setAccessToken(''); setCachedUser(null); sessionStorage.removeItem('tblthSessionUserId');
}
export { API_BASE };
