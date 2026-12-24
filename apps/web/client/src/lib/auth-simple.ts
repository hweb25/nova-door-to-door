// Simple authentication system for Association Khouna portal
export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  org_id?: number;
  status?: string;
  profile_image?: string;
  phone_number?: string;
  created_at?: string;
  updated_at?: string;
}

export async function loginWithCredentials(username: string, password: string): Promise<User> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: username, password }),
  });

  if (!response.ok) {
    let errorMessage = 'Échec de la connexion';
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch {
      const errorText = await response.text();
      errorMessage = errorText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  const responseData = await response.json();
  let user;

  if (responseData.user) {
    user = responseData.user;
  } else {
    user = responseData;
  }

  // Store auth token and user in sessionStorage
  if (user.access_token) {
    sessionStorage.setItem('azirm_token', user.access_token);
  }
  sessionStorage.setItem('azirm_user', JSON.stringify(user));

  return user;
}

export function logout() {
  sessionStorage.removeItem('azirm_token');
  sessionStorage.removeItem('azirm_user');
  fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
}

export function getStoredUser(): User | null {
  try {
    const stored = sessionStorage.getItem('azirm_user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  return sessionStorage.getItem('azirm_token');
}

export function isAuthenticated(): boolean {
  return !!(getAuthToken() && getStoredUser());
}