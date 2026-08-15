import type {
  AdminUser,
  AnalystEntry,
  Answers,
  LogRow,
  RunState,
  SocratesData,
  StatusOverview,
  User,
} from "./types";

const BASE = (process.env.NEXT_PUBLIC_ATHENA_URL || "").replace(/\/$/, "");

const TIMEOUT_MS = 20000;

// Токен не хранится в браузере: сессия живёт в HttpOnly cookie (athena_session)
// на стороне сервера. Здесь хранится только объект юзера — для отображения роли.
const USER_SESSION = "athena:user:session";
const USER_PERSIST = "athena:user:persist";

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export function getStoredUser(): User | null {
  const raw =
    sessionStorage.getItem(USER_SESSION) || localStorage.getItem(USER_PERSIST);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setAuth(user: User, remember: boolean) {
  if (remember) {
    localStorage.setItem(USER_PERSIST, JSON.stringify(user));
    sessionStorage.removeItem(USER_SESSION);
  } else {
    sessionStorage.setItem(USER_SESSION, JSON.stringify(user));
    localStorage.removeItem(USER_PERSIST);
  }
}

export function clearAuth() {
  sessionStorage.removeItem(USER_SESSION);
  localStorage.removeItem(USER_PERSIST);
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  let body: string | undefined;
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  let res: Response;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    res = await fetch(BASE + path, {
      method: options.method || "GET",
      headers,
      body,
      cache: "no-store",
      credentials: "include",
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, "network");
  } finally {
    clearTimeout(timer);
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // пустое тело — не JSON
  }
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error: unknown }).error)
        : res.statusText;
    throw new ApiError(res.status, message, data);
  }
  return data as T;
}

export const api = {
  login: (key: string, remember: boolean) =>
    request<{ ok: boolean; user: User }>("/api/login", {
      method: "POST",
      body: { key, remember },
    }),

  me: () => request<{ ok: boolean; user: User }>("/api/me"),

  logout: () => request<{ ok: boolean }>("/api/logout", { method: "POST" }),

  latest: () =>
    request<{ ok: boolean; answers: Answers }>("/api/latest"),

  analysts: () =>
    request<{ ok: boolean; analysts: Record<string, AnalystEntry> }>(
      "/api/analysts",
    ),

  statusOverview: () =>
    request<StatusOverview>("/api/status"),

  status: (runId: string) => request<RunState>(`/api/status/${runId}`),

  analyze: (body: { horizon: number; leverage: number }) =>
    request<{ ok: boolean; run_id: string; status: string }>("/api/analyze", {
      method: "POST",
      body,
    }),

  admin: {
    users: () => request<{ ok: boolean; users: AdminUser[] }>("/api/admin/users"),
    logs: () => request<{ ok: boolean; logs: LogRow[] }>("/api/admin/logs"),
    socrates: () => request<SocratesData>("/api/admin/socrates"),
    createUser: (username: string, role: string, keyName?: string) =>
      request<{
        ok: boolean;
        user: { username: string; role: string; key: string };
      }>("/api/admin/users", {
        method: "POST",
        body: { username, role, key_name: keyName },
      }),
    addKey: (userId: number, keyName?: string) =>
      request<{ ok: boolean; key: string }>("/api/admin/users/keys", {
        method: "POST",
        body: { user_id: userId, key_name: keyName },
      }),
    setRole: (userId: number, role: string) =>
      request<{ ok: boolean }>("/api/admin/users/role", {
        method: "POST",
        body: { user_id: userId, role },
      }),
    setActive: (userId: number, active: boolean) =>
      request<{ ok: boolean }>("/api/admin/users/active", {
        method: "POST",
        body: { user_id: userId, active },
      }),
    revokeKey: (keyId: number) =>
      request<{ ok: boolean }>("/api/admin/keys/revoke", {
        method: "POST",
        body: { key_id: keyId },
      }),
  },
};