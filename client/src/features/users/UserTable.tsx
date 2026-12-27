import { Loader2, Pencil, Trash2 } from "lucide-react";
import type { User } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { DANGER_BTN, formatDateId, getId, getInitials, getRoleBadge } from "./user-ui";

const TH = "text-[11px] uppercase tracking-wider";

interface Props {
  users: User[];
  loading: boolean;
  activeId: string;
  deletingId: string | null;
  onSelect: (id: string) => void;
  onEdit: (u: User) => void;
  onDelete: (u: User) => void;
}

function Message({ children, muted = true }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <TableRow>
      <TableCell colSpan={5} className={cn("py-8 text-center", muted && "text-muted-foreground")}>{children}</TableCell>
    </TableRow>
  );
}

export function UserTable({ users, loading, activeId, deletingId, onSelect, onEdit, onDelete }: Props) {
  return (
    <div className="min-w-0 rounded-xl border bg-card p-4">
      <Table>
        <TableHeader>
          <TableRow>
            {["Akun User", "No. Telepon", "Role", "Terdaftar"].map((h) => <TableHead key={h} className={TH}>{h}</TableHead>)}
            <TableHead className={cn(TH, "text-right")}>Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <Message>
              <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Memuat data akun user…</span>
            </Message>
          ) : users.length === 0 ? (
            <Message>Tidak ada akun user yang cocok dengan filter.</Message>
          ) : (
            users.map((u) => {
              const id = getId(u);
              const selected = id === activeId;
              const badge = getRoleBadge(u.role);
              return (
                <TableRow key={id} data-state={selected ? "selected" : undefined} onClick={() => onSelect(id)}
                  className={cn("cursor-pointer", selected && "bg-primary/10 hover:bg-primary/15")}>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{getInitials(u.name)}</span>
                      <div><p className="font-bold">{u.name || "Nama tidak tersedia"}</p><p className="text-xs text-muted-foreground">{u.email || "Email tidak tersedia"}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">{u.number_phone || "-"}</TableCell>
                  <TableCell className="whitespace-nowrap"><span className={cn("inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold", badge.className)}>{badge.label}</span></TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateId(u.createdAt)}</TableCell>
                  <TableCell className="whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex items-center gap-1.5">
                      {/* <IconBtn label={`Lihat detail ${u.name}`} onClick={() => onSelect(id)}><Eye className="size-4" /></IconBtn> */}
                      <IconBtn label={`Ubah ${u.name}`} onClick={() => onEdit(u)} className={"rounded-lg"}><Pencil className="size-4" /></IconBtn>
                      <IconBtn label={`Hapus ${u.name}`} onClick={() => onDelete(u)} disabled={deletingId === id} className={DANGER_BTN}><Trash2 className="size-4" /></IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function IconBtn({ label, className, children, ...p }: React.ComponentProps<typeof Button> & { label: string }) {
  return <Button type="button" variant="outline" size="icon" aria-label={label} className={cn("size-10", className)} {...p}>{children}</Button>;
}