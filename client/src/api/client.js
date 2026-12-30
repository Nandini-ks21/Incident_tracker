const STORAGE_KEY = 'incident-tracker-session';

export const loadSession = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

export const saveSession = (session) =>
  session
    ? localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    : localStorage.removeItem(STORAGE_KEY);

// Single place for headers, JSON parsing and error messages
export async function api(path, { method = 'GET', body } = {}) {
  const token = loadSession()?.token;
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && token) {
      saveSession(null);
      window.location.assign('/');
    }
    throw new Error(data?.message || 'Request failed');
  }
  return data;
}
