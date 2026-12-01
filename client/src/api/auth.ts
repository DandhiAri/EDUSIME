import type { LoginInput, User } from "@shareit/shared";

const BASE_URL = import.meta.env.VITE_API_URL ?? "/api";
const AUTH_URL = `${BASE_URL}/auth`;
const SESSION_HINT_KEY = "sim_has_session";

export class ApiError extends Error {
  status : number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiEror";
    this.status = status;
  } 
}

async function parseJsonSafe(res:Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function login(data: LoginInput, remember: true): Promise<{ user: User; token?: string }> {
  const res = await fetch(`${AUTH_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({...data, remember}),
  });

  const body = await parseJsonSafe(res);
  if (!res.ok) throw new ApiError(body.message ?? "Login gagal",res.status);

  return body?.data;
}
export async function autoLogin() : Promise<{user: User, token?:string}> {
  const res = await fetch(`${AUTH_URL}/auto-login`,{
    method: "POST",
    credentials: "include",
  });
  const body = await parseJsonSafe(res);
  if(!res.ok) throw new ApiError(body?.message ?? "Sesi tidak ditemukan",res.status);
  return body?.data;
}
export async function getUserActive(): Promise<User> {
  const res = await fetch(`${AUTH_URL}/userActive`, {
    credentials: "include",
  });

  const body = await parseJsonSafe(res);
  if (!res.ok) throw new ApiError(body?.message ?? "Sesi tidak valid", res.status);

  return body?.data;
}

export async function logout(): Promise<void> {
  await fetch(`${AUTH_URL}/logout`, {
    method: "POST",
    credentials: "include",
  });
}

export function markSessionActive(remember = true) {
  if (remember) {
    localStorage.setItem(SESSION_HINT_KEY, "1");
    sessionStorage.removeItem(SESSION_HINT_KEY);
  } else {
    sessionStorage.setItem(SESSION_HINT_KEY, "1");
    localStorage.removeItem(SESSION_HINT_KEY);
  }
}

export function clearSessionHint() {
  localStorage.removeItem(SESSION_HINT_KEY);
  sessionStorage.removeItem(SESSION_HINT_KEY);
}

export function hasSessionHint(): boolean {
  return localStorage.getItem(SESSION_HINT_KEY) === "1" || sessionStorage.getItem(SESSION_HINT_KEY) === "1";
}

// export async function getMe() : Promise<User> {
//   const token = localStorage.getItem("token");

//   const res = await fetch(`${BASE_URL}/me`, {
//     headers: { Authorization: `Bearer ${token}` },
//   })
//   const body = await res.json();
//   if(!res.ok) throw new Error(body.message ?? "Sesi tidak valid")

//   return body.data
// }