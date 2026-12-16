import { Pencil, Trash2 } from "lucide-react";
import type { User } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import { DANGER_BTN, formatDateId, getInitials } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";
import type { Student } from "@shareit/shared";
import { ageFrom } from "./student-ui";

interface Props {
  student: Student | null;
  loading: boolean;
  deletingId: string | null;
  className: string;
  account?: User;
  onEdit: (s: Student) => void;
  onDelete: (s: Student) => void;
}

export function StudentDetailPanel({ student, loading, deletingId, className, account, onEdit, onDelete }: Props) {
  if (!student) {
    return <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">{loading ? "Memuat detail siswa…" : "Pilih siswa untuk melihat detail."}</div>;
  }
  const age = ageFrom(student.tanggal_lahir);
  const rows: [string, string, string?][] = [
    ["NIS", student.nis, "tabular-nums"],
    ["NISN", student.nisn, "tabular-nums"],
    ["Jenis kelamin", student.jenis_kelamin],
    ["Tempat lahir", student.tempat_lahir],
    ["Tanggal lahir", `${formatDateId(student.tanggal_lahir)}${age !== null ? ` (${age} thn)` : ""}`],
    ["Agama", student.agama],
    ["No. HP", student.no_hp, "tabular-nums"],
    ["Alamat", student.alamat, "break-words"],
    ["Kelas", className],
    ["Akun user", account ? `${account.name} · ${account.email}` : "-", "break-all"],
    ["Dibuat", formatDateId(student.createdAt)],
    ["Diperbarui", formatDateId(student.updatedAt)],
  ];
  return (
    <div className="flex flex-col justify-between gap-5 rounded-xl border bg-card p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-bold">Detail Siswa</h2>
          <span className="rounded-full border border-primary/30 bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground">{className}</span>
        </div>
        <div className="mt-4 flex items-center gap-3.5 border-b pb-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-base font-extrabold text-accent-foreground">{getInitials(student.name)}</span>
          <div className="min-w-0">
            <p className="text-base font-extrabold">{student.name}</p>
            <p className="text-xs text-muted-foreground">{student.jenis_kelamin} · {student.agama}</p>
          </div>
        </div>
        <dl className="mt-4 space-y-3 text-[13px]">
          {rows.map(([dt, dd, cls]) => (
            <div key={dt} className="grid grid-cols-[110px_1fr] gap-3">
              <dt className="text-muted-foreground">{dt}</dt>
              <dd className={cn("font-medium", cls)}>{dd || "-"}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex items-center gap-2.5 border-t pt-4">
        <Button type="button" variant="outline" className="h-11 flex-1 gap-2 font-semibold rounded-lg" onClick={() => onEdit(student)}><Pencil className="size-4" aria-hidden />Ubah</Button>
        <Button type="button" variant="outline" disabled={deletingId === student._id} onClick={() => onDelete(student)} className={cn("h-11 flex-1 gap-2 font-semibold", DANGER_BTN)}><Trash2 className="size-4" aria-hidden />Hapus</Button>
      </div>
    </div>
  );
}