import type { CreateTeacherInput, Teacher } from "@shareit/shared";
import { downloadCsv } from "@/lib/csv";

export type Gender = CreateTeacherInput["jenis_kelamin"];
export type HasId = { _id?: string; id?: string };
export type TeacherRow = Teacher &
  HasId & {
    classroomId?: string | null;
    createdAt?: string | Date;
    updatedAt?: string | Date;
  };

export const resolveId = (item?: HasId | null): string => String(item?._id ?? item?.id ?? "");
export const withResolvedId = <T extends HasId>(item: T): T & { _id: string } => ({
  ...item,
  _id: resolveId(item),
});
export const getTeacherId = (t: Partial<TeacherRow>) => resolveId(t);

export const GENDERS: readonly Gender[] = ["Laki-laki", "Perempuan"];

export interface TeacherForm {
  nip: string;
  nik: string;
  name: string;
  jenis_kelamin: Gender | "";
  no_hp: string;
  alamat: string;
  userId: string;
  classroomId: string;
}

export const EMPTY_TEACHER: TeacherForm = {
  nip: "",
  nik: "",
  name: "",
  jenis_kelamin: "",
  no_hp: "",
  alamat: "",
  userId: "",
  classroomId: "",
};

const trimStr = (v: string) => v.trim();

export const toPayload = (f: TeacherForm) => {
  const classroomId = trimStr(f.classroomId);
  return {
    nip: trimStr(f.nip),
    nik: trimStr(f.nik),
    name: trimStr(f.name),
    jenis_kelamin: f.jenis_kelamin as Gender,
    no_hp: trimStr(f.no_hp),
    alamat: trimStr(f.alamat),
    userId: trimStr(f.userId),
    classroomId: (classroomId ?? null),
  };
};

const REQUIRED_FIELDS: ReadonlyArray<readonly [keyof TeacherForm, string]> = [
  ["nip", "NIP"],
  ["nik", "NIK"],
  ["name", "Nama"],
  ["jenis_kelamin", "Jenis kelamin"],
  ["no_hp", "Nomor HP"],
  ["alamat", "Alamat"],
  ["userId", "Akun user"],
];

export function validateTeacher(f: TeacherForm): string {
  const missing = REQUIRED_FIELDS
    .filter(([key]) => !trimStr(String(f[key] ?? "")))
    .map(([, label]) => label);

  if (missing.length > 0) return `Lengkapi dulu: ${missing.join(", ")}.`;
  if (!/^\d+$/.test(trimStr(f.nip)) || !/^\d+$/.test(trimStr(f.nik))) {
    return "NIP dan NIK hanya boleh berisi angka.";
  }
  const digitOnly = f.no_hp.replace(/\D/g, "");
  if (digitOnly.length < 12 || digitOnly.length > 15) {
    return "Nomor HP harus terdiri dari 12-15 digit angka.";
  }
  return "";
}

export function exportTeachersCsv(
  list: TeacherRow[],
  className: (id: string) => string,
  accountLabel?: (userId: string) => string,
): void {
  const header = [
    "NIP", "NIK", "Nama", "Jenis Kelamin", "No. HP", "Alamat", "Wali Kelas", "Akun User",
  ];
  const rows: unknown[][] = [
    header,
    ...list.map((t) => [
      t.nip,
      t.nik,
      t.name,
      t.jenis_kelamin,
      t.no_hp,
      t.alamat,
      t.classroomId ? className(t.classroomId) : "-",
      accountLabel ? accountLabel(t.userId) : t.userId,
    ]),
  ];

  downloadCsv("data-guru.csv", rows);
}