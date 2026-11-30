export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const WEBSITE_URL =
  process.env.NEXT_PUBLIC_WEBSITE_URL || 'http://localhost:3000';

const TOKEN_KEY = 'kb_admin_token';

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
}

// Authenticated JSON/FormData fetch helper for all admin API calls
export async function adminFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAdminToken();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    clearAdminToken();
    throw new Error(data.message || 'Session expired. Please sign in again.');
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data as T;
}

// Upload single image to Cloudinary via backend Multer route
export async function uploadAdminImage(
  file: File,
  folder: 'products' | 'crops' | 'services' | 'general' = 'products'
): Promise<{ imageUrl: string; publicId: string }> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('folder', folder);

  const res = await adminFetch<{
    success: boolean;
    imageUrl: string;
    publicId: string;
  }>('/api/upload', {
    method: 'POST',
    body: formData,
  });

  return { imageUrl: res.imageUrl, publicId: res.publicId };
}