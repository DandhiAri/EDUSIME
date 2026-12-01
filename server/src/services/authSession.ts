import crypto from "crypto";
import { Response } from "express";
import type { Role } from "@shareit/shared";
import redisClient from "../config/redis";
import { hashSessionToken } from "../middleware/auth";
import path from "path";

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari
export const SHORT_TTL_SECONDS = 60 * 60 * 12; // 12 jam di redis jika tidak di centang remember me
export const ROTATION_GRACE_SECONDS = 5; // toleransi request/tab bersamaan
const isProd = process.env.NODE_ENV === "production";

function cookiesOptions() {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "strict" : "lax") as "strict" | "lax",
    path: "/"
  }
}

export function setAuthCookie(res: Response, rawToken: string, remember = true): void {
  res.cookie("auth_token", rawToken, {
    ...cookiesOptions(),
    ...(remember ? { maxAge: SESSION_TTL_SECONDS * 1000 } : { maxAge: SHORT_TTL_SECONDS * 1000 }),
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie("auth_token", cookiesOptions());
}

export async function createAuthSession(
  res: Response,
  userId: string,
  role: Role,
  options?: { rawToken?: string; setCookie?: boolean; remember?: boolean }
): Promise<string> {
  const remember = options?.remember ?? true;
  const ttl = remember ? SESSION_TTL_SECONDS : SHORT_TTL_SECONDS;
  const rawToken = options?.rawToken ?? crypto.randomBytes(32).toString("hex");
  const key = `session:${hashSessionToken(rawToken)}`;

  await redisClient.set(
    key,
    JSON.stringify({ id: userId, role, remember }),
    { EX: ttl }
  );
  if(options?.setCookie !== false) setAuthCookie(res,rawToken, remember);
  return rawToken;
}