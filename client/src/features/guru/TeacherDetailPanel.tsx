import { Pencil, Trash2 } from "lucide-react";
import type { Teacher } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import { DANGER_BTN, getInitials } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";
import type { AccountOption, TeacherRow } from "./teacher-ui";

interface Props {
  teacher: TeacherRow | null;
  loading: boolean;
  deletingId: string | null;
  className?: string;
  account?: AccountOption;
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
  if (loading && !teacher) {
    return (
      <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
        Memuat detail guru...
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
        Pilih salah satu baris guru untuk melihat detail.
      </div>
    );
  }

  const accountText = account
    ? account.email
      ? `${account.name ?? "Akun"} (${account.email})`
      : account.name ?? teacher.userId
    : teacher.userId || "-";

  return (
    <aside className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-sm font-extrabold text-accent-foreground">
            {getInitials(teacher.name)}
          </span>
          <div>
            <h2 className="text-base font-extrabold">{teacher.name}</h2>
            <p className="text-xs text-muted-foreground">NIP: {teacher.nip || "-"}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => onEdit(teacher)} className="gap-1.5 rounded-lg">
            <Pencil className="size-3.5" />
            Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onDelete(teacher)}
            disabled={deletingId === teacher._id}
            className={cn("gap-1.5", DANGER_BTN)}
          >
            <Trash2 className="size-3.5" />
            Hapus
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 border-t pt-4 text-sm sm:grid-cols-2 2xl:grid-cols-1">
        <div>
          <dt className="text-xs text-muted-foreground">NIK</dt>
          <dd className="font-semibold">{teacher.nik || "-"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Jenis Kelamin</dt>
          <dd className="font-semibold">{teacher.jenis_kelamin || "-"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">No. HP</dt>
          <dd className="font-semibold">{teacher.no_hp || "-"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Wali Kelas</dt>
          <dd className="font-semibold">{className || (teacher.classroomId ? teacher.classroomId : "Bukan wali kelas")}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Akun User</dt>
          <dd className="break-all font-semibold">{accountText}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Alamat</dt>
          <dd className="font-semibold">{teacher.alamat || "-"}</dd>
        </div>
      </dl>
    </aside>
  );
}