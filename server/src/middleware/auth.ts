// import { Request, Response, NextFunction } from "express";
// import jwt from "jsonwebtoken";
// import type { Role } from "@shareit/shared";

// export interface AuthPayload {
//     id: string;
//     role: Role;
// }

// // Beri tahu TypeScript bahwa req.user ada
// declare global {
//     namespace Express {
//         interface Request {
//             user?: AuthPayload;
//         }
//     }
// }

// export function authenticate(req: Request, res: Response, next: NextFunction) {
//     const header = req.headers.authorization;
//     if (!header?.startsWith("Bearer ")) {
//         return res.status(401).json({ message: "Token tidak ditemukan" });
//     }
//     const token = header.slice(7).trim().replace(/^"|"$/g, "");
//     if (token.split(".").length !== 3) {
//         return res.status(401).json({ message: "Format token tidak valid" });
//     }

//     try {
//         const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload;
//         req.user = { id: payload.id, role: payload.role };
//         next();
//     } catch (err) {
//         res.status(401).json({ message: "Token tidak valid atau kedaluwarsa" });
//     }
// }

// export function requireRole(...roles: Role[]) {
//     return (req: Request, res: Response, next: NextFunction) => {
//         if (!req.user || !roles.includes(req.user.role)) {
//             return res.status(403).json({ message: "Anda tidak memiliki akses" });
//         }
//         next();
//     };
// }

// ./middleware/authenticate.ts
import crypto from "node:crypto";
import { Request, Response, NextFunction } from "express";
import type { Role } from "@shareit/shared";
import redisClient from "../config/redis";

export interface AuthPayload {
  id: string;
  role: Role;
}
type SessionRecord =
  | { id: string; role: Role; rotatedTo?: never }
  | { rotatedTo: string; id?: never; role?: never };
declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function extractToken(req: Request): string | undefined {
  if (req.cookies?.auth_token) {
    return req.cookies.auth_token;
  }

  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    return header.slice(7).trim().replace(/^"|"$/g, "");
  }

  return undefined;
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: "Token tidak ditemukan 4" });
  }

  try {
    let rawSession = await redisClient.get(`session:${hashSessionToken(token)}`);
    if (!rawSession) {
      return res
        .status(401)
        .json({ message: "Token tidak valid atau kedaluwarsa" });
    }

    let parsed = JSON.parse(rawSession) as SessionRecord;

    // Jika token baru saja dirotasi (dalam masa grace period), arahkan ke sesi barunya
    if ("rotatedTo" in parsed && parsed.rotatedTo) {
      rawSession = await redisClient.get(parsed.rotatedTo);
      if (!rawSession) {
        return res
          .status(401)
          .json({ message: "Token tidak valid atau kedaluwarsa" });
      }
      parsed = JSON.parse(rawSession) as SessionRecord;
    }

    if (!parsed.id || !parsed.role) {
      return res
        .status(401)
        .json({ message: "Token tidak valid atau kedaluwarsa" });
    }

    req.user = { id: parsed.id, role: parsed.role };
    next();
  } catch (err) {
    res.status(401).json({ message: "Gagal memverifikasi sesi" });
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Anda tidak memiliki akses" });
    }
    next();
  };
}