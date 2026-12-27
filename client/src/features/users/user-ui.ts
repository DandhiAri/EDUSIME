import type { Role, User } from "@shareit/shared";

export type UserWithId = User & { _id?: string; id?: string };

export interface FormState {
  name: string;
  email: string;
  number_phone: string;
  role: Role;
  password: string;
}

export const EMPTY_FORM: FormState = { name: "", email: "", number_phone: "", role: "siswa", password: "" };

/* Memakai token tema supaya terbaca di mode terang & gelap */
export const ROLE_BADGE: Record<Role, { label: string; className: string }> = {
  admin: { label: "Admin", className: "border border-primary/30 bg-accent text-accent-foreground" },
  guru: { label: "Guru", className: "border border-warning/50 bg-warning/25 text-foreground" },
  siswa: { label: "Siswa", className: "border border-success-text/30 bg-success-bg text-success-text" },
};
export const getRoleBadge = (role?: string | null) =>
  ROLE_BADGE[role as Role] ?? { label: role || "Tidak diketahui", className: "border bg-muted text-muted-foreground" };
export const ROLE_FILTER_LABEL: Record<"all" | Role, string> = { all: "Semua role", admin: "Admin", guru: "Guru", siswa: "Siswa" };

export const SELECT_TRIGGER = "h-11 w-full rounded-lg border border-input bg-card px-3.5 text-sm shadow-none dark:bg-card";
export const SELECT_CONTENT = "rounded-xl border bg-card p-1 shadow-xl";
export const SELECT_ITEM = "min-h-10 rounded-lg px-3 text-sm";
export const DANGER_BTN = "border-destructive/40 bg-destructive/10 text-destructive-text hover:bg-destructive/20 hover:text-destructive-text rounded-lg rounded-lg";

export const getId = (u: Partial<UserWithId>) => u._id ?? u.id ?? "";

export const getInitials = (name?: string | null) =>
  (name ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";

export const formatDateId = (iso?: string | Date) =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export const getErrMsg = (err: unknown, fallback: string) => {
  const e = err as { response?: { data?: { message?: string } }; message?: string };
  return e?.response?.data?.message ?? e?.message ?? fallback;
};

/** Mengembalikan pesan error, atau string kosong bila valid. */
export function validateForm(f: FormState, isEdit: boolean) {
  if (!f.name.trim() || !f.email.trim() || !f.number_phone.trim()) return "Nama, email, dan nomor telepon wajib diisi.";
  if (!isEdit && f.password.length < 6) return "Password wajib diisi minimal 6 karakter untuk akun baru.";
  return "";
}

// export function exportUsersCsv(users: User[], filename = "akun-user.csv") {
//   const rows = [
//     ["Nama", "Email", "Nomor Telepon", "Role", "Dibuat"],
//     ...users.map((u) => [u.name, u.email, u.number_phone, u.role, formatDateId(u.createdAt)]),
//   ];
//   const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");
//   const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
//   const a = document.createElement("a");
//   a.href = url;
//   a.download = filename;
//   a.click();
//   URL.revokeObjectURL(url);
// }