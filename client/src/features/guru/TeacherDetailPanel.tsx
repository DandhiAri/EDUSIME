import { Pencil, Trash2 } from "lucide-react";
import type { Teacher,User } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import { DANGER_BTN, getInitials } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";
import type { TeacherRow } from "./teacher-ui";

interface Props {
  teacher: TeacherRow | null;
  loading: boolean;
  deletingId: string | null;
  className?: string;
  account?: User;
  onEdit: (t: Teacher) => void;
  onDelete: (t: Teacher) => void;
}

export function TeacherDetailPanel({
  teacher,
  loading,
  deletingId,
  className,
  account,
  onEdit,
  onDelete,
}: Props) {
  if (!teacher) {
    return (
      <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
        {loading ? "Memuat detail guru…" : "Pilih guru untuk melihat detail."}
      </div>
    );
  }

  const waliLabel =
    className || (teacher.classroomId ? teacher.classroomId : "Bukan wali kelas");

  const accountText = account
    ? account.email
      ? `${account.name ?? "Akun"} · ${account.email}`
      : account.name ?? teacher.userId ?? "-"
    : teacher.userId || "-";

  const rows: [string, string, string?][] = [
    ["NIP", teacher.nip || "", "tabular-nums"],
    ["NIK", teacher.nik || "", "tabular-nums"],
    ["Jenis kelamin", teacher.jenis_kelamin || ""],
    ["No. HP", teacher.no_hp || "", "tabular-nums"],
    ["Wali kelas", waliLabel],
    ["Akun user", accountText, "break-all"],
    ["Alamat", teacher.alamat || "", "break-words"],
  ];

  return (
    <div className="flex flex-col justify-between gap-5 rounded-xl border bg-card p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-bold">Detail Guru</h2>
          <span className="rounded-full border border-primary/30 bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground">
            {waliLabel}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3.5 border-b pb-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-base font-extrabold text-accent-foreground">
            {getInitials(teacher.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-extrabold">{teacher.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {teacher.jenis_kelamin || "-"}
              {teacher.nip ? ` · NIP ${teacher.nip}` : ""}
            </p>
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
        <Button
          type="button"
          variant="outline"
          className="h-11 flex-1 gap-2 rounded-lg font-semibold"
          onClick={() => onEdit(teacher)}
        >
          <Pencil className="size-4" aria-hidden />
          Ubah
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={deletingId === teacher._id}
          onClick={() => onDelete(teacher)}
          className={cn("h-11 flex-1 gap-2 font-semibold", DANGER_BTN)}
        >
          <Trash2 className="size-4" aria-hidden />
          Hapus
        </Button>
      </div>
    </div>
  );
}