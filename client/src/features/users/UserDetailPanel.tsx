import { Pencil, Trash2 } from "lucide-react";
import type { User } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DANGER_BTN, formatDateId, getId, getInitials, getRoleBadge } from "./user-ui";

interface Props {
  user: User | null;
  loading: boolean;
  deletingId: string | null;
  onEdit: (u: User) => void;
  onDelete: (u: User) => void;
}

export function UserDetailPanel({ user, loading, deletingId, onEdit, onDelete }: Props) {
  if (!user) {
    return (
      <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
        {loading ? "Memuat detail akun…" : "Pilih akun untuk melihat detail."}
      </div>
    );
  }
  const badge = getRoleBadge(user.role);
  const rows: [string, string, string][] = [
    ["Email", user.email || "-", "break-all font-medium"],
    ["No. Telepon", user.number_phone || "-", "tabular-nums font-medium"],
    ["Role", badge.label.toUpperCase(), "font-semibold"],
    ["Dibuat", formatDateId(user.createdAt), "font-medium"],
    ["Diperbarui", formatDateId(user.updatedAt), "font-medium"],
  ];
  return (
    <div className="flex flex-col justify-between gap-5 rounded-xl border bg-card p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-bold">Detail Akun</h2>
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", badge.className)}>{badge.label}</span>
        </div>
        <div className="mt-4 flex items-center gap-3.5 border-b pb-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-sm font-extrabold text-accent-foreground">{getInitials(user.name)}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name || "Nama tidak tersedia"}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email || "Email tidak tersedia"}</p>
          </div>
        </div>
        <dl className="mt-4 space-y-3 text-[13px]">
          {rows.map(([dt, dd, cls]) => (
            <div key={dt} className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">{dt}</dt>
              <dd className={cn("text-right", cls)}>{dd}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex items-center gap-2.5 border-t pt-4">
        <Button type="button" variant="outline" className="h-11 flex-1 gap-2 font-semibold rounded-lg" onClick={() => onEdit(user)}>
          <Pencil className="size-4" aria-hidden />Ubah
        </Button>
        <Button type="button" variant="outline" disabled={deletingId === getId(user)} onClick={() => onDelete(user)} className={cn("h-11 flex-1 gap-2 font-semibold", DANGER_BTN)}>
          <Trash2 className="size-4" aria-hidden />Hapus
        </Button>
      </div>
    </div>
  );
}