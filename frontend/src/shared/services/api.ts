const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('siao_token');
  const activeRole = localStorage.getItem('siao_active_role');
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (activeRole) headers['X-SIAO-Role'] = activeRole;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (response.status === 401) {
    localStorage.removeItem('siao_token');
    localStorage.removeItem('siao_active_role');
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const validationErrors = data.errors ? Object.values(data.errors).flat().join(' ') : '';
    throw new Error(validationErrors || data.message || `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}
