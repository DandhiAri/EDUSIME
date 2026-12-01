import crypto from "crypto";
import { Response } from "express";
import type { Role } from "@shareit/shared";
import redisClient from "../config/redis";
import { hashSessionToken } from "../middleware/auth";
import path from "path";

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari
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

export function setAuthCookie(res: Response, rawToken: string): void {
  res.cookie("auth_token", rawToken, {
    ...cookiesOptions(),
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie("auth_token", cookiesOptions());
}

export async function createAuthSession(
  res: Response,
  userId: string,
  role: Role,
  options?: { rawToken?: string; setCookie?: boolean}
): Promise<string> {
  const rawToken = options?.rawToken ?? crypto.randomBytes(32).toString("hex");
  const key = `session:${hashSessionToken(rawToken)}`;

  await redisClient.set(
    key,
    JSON.stringify({ id: userId, role }),
    { EX: SESSION_TTL_SECONDS }
  );
  if(options?.setCookie !== false) setAuthCookie(res,rawToken);
  return rawToken;
}