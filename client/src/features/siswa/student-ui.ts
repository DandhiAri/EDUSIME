import type { CreateStudentInput, Student } from "@shareit/shared";
import { formatDateId } from "@/features/users/user-ui";

export type Gender = CreateStudentInput["jenis_kelamin"];
export type HasId = { _id?: string; id?: string };
export type StudentRow = Student & HasId & { createdAt?: string | Date; updatedAt?: string | Date };

export const resolveId = (item?: HasId | null): string => String(item?._id ?? item?.id ?? "");
export const withResolvedId = <T extends HasId>(item: T): T & { _id: string } => ({
  ...item,
  _id: resolveId(item),
});
export const getStudentId = (s: Partial<StudentRow>) => resolveId(s);

export const GENDERS: readonly Gender[] = ["Laki-laki", "Perempuan"];
export const RELIGIONS = ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"] as const;

export interface StudentForm {
  nis: string;
  nisn: string;
  name: string;
  jenis_kelamin: Gender | "";
  tanggal_lahir: string;
  tempat_lahir: string;
  agama: string;
  no_hp: string;
  alamat: string;
  userId: string;
  classroomId: string;
}

export const EMPTY_STUDENT: StudentForm = {
  nis: "",
  nisn: "",
  name: "",
  jenis_kelamin: "",
  tanggal_lahir: "",
  tempat_lahir: "",
  agama: "",
  no_hp: "",
  alamat: "",
  userId: "",
  classroomId: "",
};

const trimStr = (v: string) => v.trim();

export const toPayload = (f: StudentForm): CreateStudentInput => ({
  nis: trimStr(f.nis),
  nisn: trimStr(f.nisn),
  name: trimStr(f.name),
  jenis_kelamin: f.jenis_kelamin as Gender,
  tanggal_lahir: new Date(f.tanggal_lahir),
  tempat_lahir: trimStr(f.tempat_lahir),
  agama: trimStr(f.agama),
  no_hp: trimStr(f.no_hp),
  alamat: trimStr(f.alamat),
  userId: trimStr(f.userId),
  classroomId: trimStr(f.classroomId),
});

type DateLike = string | number | Date | null | undefined;

const parseValidDate = (value: DateLike): Date | null => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function toDateInput(value: DateLike): string {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  return parseValidDate(value)?.toISOString().slice(0, 10) ?? "";
}

export function ageFrom(value: DateLike): number | null {
  const birth = parseValidDate(value);
  if (!birth) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
  return age >= 0 ? age : null;
}

const REQUIRED_FIELDS: ReadonlyArray<readonly [keyof StudentForm, string]> = [
  ["nis", "NIS"],
  ["nisn", "NISN"],
  ["name", "Nama"],
  ["jenis_kelamin", "Jenis kelamin"],
  ["tanggal_lahir", "Tanggal lahir"],
  ["tempat_lahir", "Tempat lahir"],
  ["agama", "Agama"],
  ["no_hp", "Nomor HP"],
  ["alamat", "Alamat"],
  ["classroomId", "Kelas"],
  ["userId", "Akun user"],
];

export function validateStudent(f: StudentForm): string {
  const missing = REQUIRED_FIELDS
    .filter(([key]) => !trimStr(String(f[key])))
    .map(([, label]) => label);

  if (missing.length > 0) return `Lengkapi dulu: ${missing.join(", ")}.`;
  if (!/^\d+$/.test(trimStr(f.nis)) || !/^\d+$/.test(trimStr(f.nisn))) {
    return "NIS dan NISN hanya boleh berisi angka.";
  }
  const digitOnly = f.no_hp.replace(/\D/g, "");
  if (digitOnly.length < 12 || digitOnly.length > 15) {
    return "Nomor HP harus terdiri dari 9-15 digit angka.";
  }
  return "";
}

export function exportStudentsCsv(list: StudentRow[], className: (id: string) => string): void {
  const header = [
    "NIS", "NISN", "Nama", "Jenis Kelamin", "Tempat Lahir",
    "Tanggal Lahir", "Agama", "No. HP", "Alamat", "Kelas",
  ];
  const rows = [
    header,
    ...list.map((s) => [
      s.nis,
      s.nisn,
      s.name,
      s.jenis_kelamin,
      s.tempat_lahir,
      formatDateId(s.tanggal_lahir),
      s.agama,
      s.no_hp,
      s.alamat,
      className(s.classroomId),
    ]),
  ];
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "data-siswa.csv";
  link.click();
  URL.revokeObjectURL(url);
}