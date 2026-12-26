import { AuthResponse, Student, StudentFilters, StudentFormData, User } from "./types";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredAuth(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function clearStoredAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  includeAuth = true
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (includeAuth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Token ${token}`;
    }
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    const fieldErrors: Record<string, string> = {};
    let message = "Something went wrong. Please try again.";

    if (data && typeof data === "object") {
      const obj = data as Record<string, unknown>;
      if (typeof obj.detail === "string") {
        message = obj.detail;
      } else if (Array.isArray(obj.non_field_errors) && obj.non_field_errors.length > 0) {
        message = String(obj.non_field_errors[0]);
      } else {
        for (const [key, value] of Object.entries(obj)) {
          if (Array.isArray(value) && value.length > 0) {
            fieldErrors[key] = String(value[0]);
          } else if (typeof value === "string") {
            fieldErrors[key] = value;
          }
        }
        const firstErr = Object.values(fieldErrors)[0];
        if (firstErr) {
          message = firstErr;
        }
      }
    }

    throw new ApiError(message, response.status, fieldErrors);
  }

  return data as T;
}

export const authApi = {
  register: (payload: {
    username: string;
    email: string;
    password: string;
    confirm_password: string;
    full_name?: string;
  }) =>
    request<AuthResponse>(
      "/api/auth/register/",
      { method: "POST", body: JSON.stringify(payload) },
      false
    ),

  login: (payload: { username: string; password: string }) =>
    request<AuthResponse>(
      "/api/auth/login/",
      { method: "POST", body: JSON.stringify(payload) },
      false
    ),

  logout: () => request<{ message: string }>("/api/auth/logout/", { method: "POST" }),

  me: () => request<{ user: User }>("/api/auth/me/"),
};

export const studentApi = {
  list: (filters?: Partial<StudentFilters>) => {
    const params = new URLSearchParams();
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.course && filters.course !== "all") params.set("course", filters.course);
    if (filters?.year && filters.year !== "all") params.set("year", filters.year);
    const query = params.toString();
    return request<Student[]>(`/api/students/${query ? `?${query}` : ""}`);
  },

  create: (payload: StudentFormData) =>
    request<Student>("/api/students/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: StudentFormData) =>
    request<Student>(`/api/students/${id}/`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    request<void>(`/api/students/${id}/`, {
      method: "DELETE",
    }),
};
