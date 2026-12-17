import { Loader2, Pencil, Trash2 } from "lucide-react";
import type { Teacher } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DANGER_BTN, getInitials } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";
import type { TeacherRow } from "./teacher-ui";

const TH = "text-[11px] uppercase tracking-wider whitespace-nowrap";
const HEAD = ["Guru", "Jenis Kelamin", "Wali Kelas", "No. HP"];

interface Props {
  teachers: TeacherRow[];
  loading: boolean;
  activeId: string;
  deletingId: string | null;
  classNameOf?: (classroomId: string) => string;
  onSelect: (id: string) => void;
  onEdit: (t: Teacher) => void;
  onDelete: (t: Teacher) => void;
}

function IconBtn({ label, className, children, ...p }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Button type="button" variant="outline" size="icon" aria-label={label} className={cn("size-10", className)} {...p}>
      {children}
    </Button>
  );
}

export function TeacherTable({
  teachers,
  loading,
  activeId,
  deletingId,
  classNameOf,
  onSelect,
  onEdit,
  onDelete,
}: Props) {
  const span = HEAD.length + 1;

  return (
    <div className="min-w-0 rounded-xl border bg-card p-4">
      <Table>
        <TableHeader>
          <TableRow>
            {HEAD.map((h) => (
              <TableHead key={h} className={TH}>
                {h}
              </TableHead>
            ))}
            <TableHead className={cn(TH, "text-right")}>Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={span} className="py-10 text-center text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" />
                  Memuat data guru…
                </span>
              </TableCell>
            </TableRow>
          ) : teachers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={span} className="py-8 text-center text-muted-foreground">
                Tidak ada guru yang cocok dengan filter.
              </TableCell>
            </TableRow>
          ) : (
            teachers.map((t) => {
              const selected = t._id === activeId;
              const waliLabel = t.classroomId ? classNameOf?.(t.classroomId) || t.classroomId : "-";

              return (
                <TableRow
                  key={t._id}
                  data-state={selected ? "selected" : undefined}
                  onClick={() => onSelect(t._id)}
                  className={cn("cursor-pointer", selected && "bg-primary/10 hover:bg-primary/15")}
                >
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                        {getInitials(t.name)}
                      </span>
                      <div>
                        <p className="font-bold">{t.name}</p>
                        <p className="text-xs tabular-nums text-muted-foreground">NIP {t.nip || "-"}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{t.jenis_kelamin || "-"}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {t.classroomId ? (
                      <span className="inline-block rounded-full border border-primary/30 bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
                        {waliLabel}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">
                    {t.no_hp || "-"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex items-center gap-1.5">
                      <IconBtn label={`Ubah ${t.name}`} onClick={() => onEdit(t)} className={"rounded-lg"}>
                        <Pencil className="size-4" />
                      </IconBtn>
                      <IconBtn
                        label={`Hapus ${t.name}`}
                        onClick={() => onDelete(t)}
                        disabled={deletingId === t._id}
                        className={DANGER_BTN}
                      >
                        <Trash2 className="size-4" />
                      </IconBtn>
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