const BASE_URL = import.meta.env.VITE_WORKER_API_URL || "http://localhost:8000";
const TOKEN_KEY = "fw_token";

export type Health = { status: string; database: string };

export type User = {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  must_change_password: boolean;
  roles: string[];
  duties: string[];
};

export type Role = { code: string; name: string; duties: string[] };

export type UserRow = { id: number; email: string; full_name: string; is_active: boolean; roles: string[] };

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable: nothing to clear
  }
}

function saveToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // storage unavailable: the user stays logged in until the page reloads
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // response wasn't JSON: keep the generic message
    }
    throw new ApiError(detail, res.status);
  }
  return res.json();
}

export async function getHealth(): Promise<Health> {
  const res = await fetch(`${BASE_URL}/health`);
  if (!res.ok) throw new Error(`Backend returned ${res.status}`);
  return res.json();
}

export async function login(email: string, password: string): Promise<User> {
  const data = await request<{ token: string; user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveToken(data.token);
  return data.user;
}

export const getMe = () => request<User>("/auth/me");

export const changePassword = (current_password: string, new_password: string) =>
  request<{ ok: boolean }>("/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ current_password, new_password }),
  });

export const listRoles = () => request<Role[]>("/roles");

export const listUsers = () => request<UserRow[]>("/users");

export const createUser = (body: {
  email: string;
  full_name: string;
  temporary_password: string;
  role_codes: string[];
}) => request<User>("/users", { method: "POST", body: JSON.stringify(body) });
