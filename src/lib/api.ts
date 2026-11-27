import { config } from '@/config';

/** An HTTP error from the Titalis backend. `status` 0 means the request never got a response. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Session token, sent as `Authorization: Bearer <token>`. */
  token?: string | null;
};

/** Calls the backend and returns the parsed JSON body (or `undefined` for 204). */
export async function apiRequest<T>(path: string, { method = 'GET', body, token }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${config.apiUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    throw new ApiError(0, `Can't reach the server: ${(error as Error).message}`);
  }

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (data && typeof data.error === 'string' && data.error) || response.statusText;
    throw new ApiError(response.status, message);
  }
  return data as T;
}
