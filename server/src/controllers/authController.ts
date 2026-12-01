// import { Request,Response } from "express";
// import bcrypt from "bcrypt";
// import jwt from "jsonwebtoken";
// import { loginSchema } from "@shareit/shared";
// import type { User as UserResponse } from "@shareit/shared";
// import { userRepository, UserRepository } from "../repositories/user.repository";
// import type Users from "../models/user";

// function toUserResponse(user: Users): UserResponse {
//     const fallback = user._id.getTimestamp();
//     return {
//         _id: user._id.toString(),
//         name: user.name,
//         email: user.email,
//         number_phone: user.number_phone,
//         role: user.role,
//         createdAt: (user.createdAt ?? fallback).toISOString(),
//         updatedAt: (user.updatedAt ?? user.createdAt ?? fallback).toISOString(),
//     }
// }

// export async function login(req:Request, res: Response) {
//     const parsed = loginSchema.safeParse(req.body);
//     if (!parsed.success) {
//         return res.status(400).json({
//             message: "Data tidak valid",
//             details : parsed.error.flatten()
//         })
//     }
//     try {
//         const { email,password } = parsed.data;
//         const user = await userRepository.findByEmail(email);

//         const valid = user && (await bcrypt.compare(password, user.password));
//         if (!user || !valid) {
//             return res.status(401).json({ message: "Email atau password salah" })
//         }

//         const secret = process.env.JWT_SECRET;
//         if (!secret) throw new Error("JWT secret belum diatur")
        
//         const token = jwt.sign(
//             {id: user._id.toString(), role: user.role},
//             secret,
//             { expiresIn: (process.env.JWT_EXPIRES_IN ?? "1d") as jwt.SignOptions["expiresIn"]}
//         )
//         res.status(200).json({
//             message: "Login berhasil",
//             data: { user: toUserResponse(user), token }
//         })
//     } catch (error) {
//         console.log(error);
//         res.status(500).json({ message: "Gagal Login"})
//     }
// }

// // mengembalikan data user yang sedang login, berdasarkan toke yang dikirim.
// // memulihkan sesi saat halaman di refresh
// // menampilkan profil nama di navbar dan menentukan tampilan role yang sesuai
// export async function me(req: Request, res: Response) {
//     try {
//         const user = await userRepository.findById(req.user!.id)
//         if(!user) return res.status(401).json({ message: "User tidak ditemukan" })
//         res.json({ message: "Profil", data: toUserResponse(user) })
//     } catch (error) {
//         console.log(error)
//         res.status(500).json({ message: "Gagal mengambil profile" })
//     }
// }

import { Request, Response } from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { loginSchema } from "@shareit/shared";
import type { Role,User as UserResponse } from "@shareit/shared";
import { userRepository } from "../repositories/user.repository";
import type Users from "../models/user";
import redisClient from "../config/redis";
import { hashSessionToken } from "../middleware/auth";
import {
  clearAuthCookie,
  createAuthSession,
  setAuthCookie,
  ROTATION_GRACE_SECONDS,
} from "../services/authSession";

function toUserResponse(user: Users): UserResponse {
  const fallback = user._id.getTimestamp();
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    number_phone: user.number_phone,
    role: user.role,
    createdAt: (user.createdAt ?? fallback).toISOString(),
    updatedAt: (user.updatedAt ?? user.createdAt ?? fallback).toISOString(),
  };
}

type StoredSession =
  | { id: string; role: Role; rotatedTo?: never; rotatedAt?: never; remember?: boolean }
  | { rotatedTo: string; rotatedAt: number; id?: never; role?: never, remember?: boolean };

// 1. Login menggunakan form (email + password)
export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Data tidak valid",
      details: parsed.error.flatten(),
    });
  }

  try {
    const { email, password } = parsed.data;
    const user = await userRepository.findByEmail(email);

    const valid = user && (await bcrypt.compare(password, user.password));
    if (!user || !valid) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const remember = req.body?.remember !== false;
    const token = await createAuthSession(
      res,
      user._id.toString(),
      user.role,
      {remember}
    );

    return res.status(200).json({
      message: "Login berhasil",
      data: {
        user: toUserResponse(user),
        token, // opsional: tetap dikirim jika client non-cookie membutuhkannya
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Gagal Login" + error });
  }
}

// 2. Auto-login tanpa mengisi form (saat buka aplikasi / refresh halaman)
// Memvalidasi token di Redis, me-rotasi token + memperbarui TTL, lalu mengembalikan data user
export async function autoLogin(req: Request, res: Response) {
  const rawToken =
    req.cookies?.auth_token ||
    (req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7).trim().replace(/^"|"$/g, "")
      : undefined);

  if (!rawToken) return res.status(401).json({ message: "Sesi tidak ditemukan, silakan login" });

  try {
    const oldKey = `session:${hashSessionToken(rawToken)}`;
    const rawSession = await redisClient.get(oldKey);

    if (!rawSession) {
      clearAuthCookie(res);
      return res
        .status(401)
        .json({ message: "Sesi berakhir atau tidak valid, silakan login" });
    }
    const parsed = JSON.parse(rawSession) as StoredSession;
    // check rotation/tabs grace periods
    if("rotatedTo" in parsed && parsed.rotatedTo) {
      const currentRaw = await redisClient.get(parsed.rotatedTo);
      if (!currentRaw) {
        clearAuthCookie(res);
        return res.status(401).json({message : "Sesi berakhir atau tidak valid, silakan login"});
      }
      const currentSession = JSON.parse(rawSession) as { id: string; role: string };
      const user = await userRepository.findById(currentSession.id);
      if (!user) {
        clearAuthCookie(res);
        return res.status(401).json({message: "User tidak ditemukan"});
      }
      return res.status(200).json({
        message: "Auto-login berhasil",
        data: {
          user: toUserResponse(user),
        }
      });
    }
    if (!parsed.id) {
      clearAuthCookie(res);
      return res.status(401).json({ message: "Sesi tidak valid, silakan login" });
    }
    const user = await userRepository.findById(parsed.id);
    if (!user) {
      await redisClient.del(oldKey);
      clearAuthCookie(res);
      return res.status(401).json({ message: "User tidak ditemukan" });
    }
    const nextRawToken = crypto.randomBytes(32).toString("hex");
    const nextKey = `session${hashSessionToken(nextRawToken)}`;

    const remember = parsed.remember ?? true;
    await createAuthSession(res, user._id.toString(), user.role, {
      rawToken: nextRawToken,
      setCookie: false,
      remember,
    });
    await redisClient.set(
      oldKey,
      JSON.stringify({rotatedTo: nextKey, rotatedAt: Date.now()}),
      {EX: ROTATION_GRACE_SECONDS}
    );
    setAuthCookie(res, nextRawToken, remember);
    return res.status(200).json({
      message: "Auto-login berhasil",
      data: {
        user: toUserResponse(user),
        token: nextRawToken,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Gagal melakukan auto-login" });
  }
}

// 3. Mengambil profil user aktif (dipakai setelah middleware `authenticate`)
export async function userActive(req: Request, res: Response) {
  try {
    const user = await userRepository.findById(req.user!.id);
    if (!user) {
      return res.status(401).json({ message: "User tidak ditemukan" });
    }
    return res.json({ message: "Profil", data: toUserResponse(user) });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Gagal mengambil profile" });
  }
}

// 4. Logout: hapus sesi dari Redis & bersihkan cookie
export async function logout(req: Request, res: Response) {
  const rawToken =
    req.cookies?.auth_token ||
    (req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7).trim().replace(/^"|"$/g, "")
      : undefined);

  try {
    if (rawToken) {
      await redisClient.del(`session:${hashSessionToken(rawToken)}`);
    }
    clearAuthCookie(res);
    return res.status(200).json({ message: "Logout berhasil" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Gagal logout" });
  }
}