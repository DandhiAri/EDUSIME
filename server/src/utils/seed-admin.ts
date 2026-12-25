import { ObjectId } from "mongodb";
import bcrypt from "bcrypt";
import Users from "../models/user";
import { userRepository } from "../repositories/user.repository";

export async function ensureInitialAdmin() {
  const email = (process.env.INITIAL_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD || "";
  const name = (process.env.INITIAL_ADMIN_NAME || "Administrator").trim();
  const numberPhone = (process.env.INITIAL_ADMIN_PHONE || "081234567890").trim();
  const role = (process.env.INITIAL_ADMIN_ROLE || "admin").trim();

  if (!email || !password) {
    console.warn(
      "[seed] INITIAL_ADMIN_EMAIL atau INITIAL_ADMIN_PASSWORD belum diatur; lewati seed user awal.",
    );
    return;
  }

  const existing = await userRepository.findByEmail(email);
  if (existing) {
    return;
  }

  const hashPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
  const adminUser = new Users(
    new ObjectId(),
    name,
    email,
    hashPassword,
    numberPhone,
    role as Users["role"],
  );

  await userRepository.create(adminUser);
  console.log(`[seed] Akun awal berhasil dibuat untuk: ${email}`);
}