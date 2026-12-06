export async function apiRequest<T>(
  getToken: () => Promise<string | null>,
  user: any,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getToken();
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (user?.primaryEmailAddress?.emailAddress) {
    headers.set('x-user-email', user.primaryEmailAddress.emailAddress);
  }
  if (user?.firstName) headers.set('x-user-name', user.firstName);

  const response = await fetch(path, { ...init, headers, credentials: 'include' });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.message || message;
    } catch {}
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
