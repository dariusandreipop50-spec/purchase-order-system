const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
  if (!response.ok) { const error = await response.json().catch(() => null); throw new Error(Array.isArray(error?.message) ? error.message.join(', ') : error?.message || 'Request failed'); }
  return response.json();
}
