import type { ApiErrorResponse, AuthResponse } from '../types/api';

const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

const AUTH_STORAGE_KEY = 'ashrith_store_admin_auth_v1';

export interface StoredAuth {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

export function getStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAuth;
    return parsed?.accessToken ? parsed : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth: AuthResponse): void {
  const payload: StoredAuth = {
    accessToken: auth.accessToken,
    refreshToken: auth.refreshToken,
    accessTokenExpiresAt: auth.accessTokenExpiresAt,
    refreshTokenExpiresAt: auth.refreshTokenExpiresAt,
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
}

export function clearStoredAuth(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  fieldErrors?: { field: string; message: string }[];

  constructor(status: number, code: string, message: string, fieldErrors?: { field: string; message: string }[]) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedCallback = handler;
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }
  refreshPromise = (async () => {
    const stored = getStoredAuth();
    if (!stored?.refreshToken) {
      return null;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: stored.refreshToken }),
      });
      if (!res.ok) {
        clearStoredAuth();
        onUnauthorizedCallback?.();
        return null;
      }
      const data = (await res.json()) as AuthResponse;
      setStoredAuth(data);
      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false, headers = {}, signal } = options;
  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };
  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth) {
    const stored = getStoredAuth();
    if (stored?.accessToken) {
      requestHeaders['Authorization'] = `Bearer ${stored.accessToken}`;
    }
  }

  const performFetch = () =>
    fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

  let response: Response;
  try {
    response = await performFetch();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiClientError(
      0,
      'NETWORK_ERROR',
      'Unable to connect to the Ashrith_Store server. Please verify the backend is running.'
    );
  }

  if (auth && response.status === 401) {
    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      requestHeaders['Authorization'] = `Bearer ${newAccessToken}`;
      response = await performFetch();
    } else {
      clearStoredAuth();
      onUnauthorizedCallback?.();
    }
  }

  if (!response.ok) {
    let parsedError: ApiErrorResponse | null = null;
    try {
      parsedError = (await response.json()) as ApiErrorResponse;
    } catch {
      // Non-JSON error response
    }
    throw new ApiClientError(
      response.status,
      parsedError?.code ?? 'HTTP_ERROR',
      parsedError?.message ?? `Request failed with status ${response.status}`,
      parsedError?.fieldErrors
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }
  return (await response.text()) as T;
}
