// src/features/students/StudentTable.tsx
import { Eye, Loader2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DANGER_BTN, formatDateId, getInitials } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";
import type { Student } from "@shareit/shared";

const TH = "text-[11px] uppercase tracking-wider whitespace-nowrap";
const HEAD = ["Siswa", "NISN", "Jenis Kelamin", "Tempat, Tgl Lahir", "Agama", "Kelas", "No. HP"];

interface Props {
  students: Student[];
  loading: boolean;
  activeId: string;
  deletingId: string | null;
  classNameOf: (id: string) => string;
  onSelect: (id: string) => void;
  onEdit: (s: Student) => void;
  onDelete: (s: Student) => void;
}

function IconBtn({ label, className, children, ...p }: React.ComponentProps<typeof Button> & { label: string }) {
  return <Button type="button" variant="outline" size="icon" aria-label={label} className={cn("size-10", className)} {...p}>{children}</Button>;
}

export function StudentTable({ students, loading, activeId, deletingId, classNameOf, onSelect, onEdit, onDelete }: Props) {
  const span = HEAD.length + 1;
  return (
    <div className="min-w-0 rounded-xl border bg-card p-4">
      <Table>
        <TableHeader>
          <TableRow>
            {HEAD.map((h) => <TableHead key={h} className={TH}>{h}</TableHead>)}
            <TableHead className={cn(TH, "text-right")}>Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow><TableCell colSpan={span} className="py-10 text-center text-muted-foreground"><span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Memuat data siswa…</span></TableCell></TableRow>
          ) : students.length === 0 ? (
            <TableRow><TableCell colSpan={span} className="py-8 text-center text-muted-foreground">Tidak ada siswa yang cocok dengan filter.</TableCell></TableRow>
          ) : (
            students.map((s) => {
              const selected = s._id === activeId;
              return (
                <TableRow key={s._id} data-state={selected ? "selected" : undefined} onClick={() => onSelect(s._id)} className={cn("cursor-pointer", selected && "bg-primary/10 hover:bg-primary/15")}>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{getInitials(s.name)}</span>
                      <div><p className="font-bold">{s.name}</p><p className="text-xs tabular-nums text-muted-foreground">NIS {s.nis}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">{s.nisn}</TableCell>
                  <TableCell className="whitespace-nowrap">{s.jenis_kelamin}</TableCell>
                  <TableCell className="whitespace-nowrap"><p>{s.tempat_lahir}</p><p className="text-xs text-muted-foreground">{formatDateId(s.tanggal_lahir)}</p></TableCell>
                  <TableCell className="whitespace-nowrap">{s.agama}</TableCell>
                  <TableCell className="whitespace-nowrap"><span className="inline-block rounded-full border border-primary/30 bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">{classNameOf(s.classroomId)}</span></TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">{s.no_hp}</TableCell>
                  <TableCell className="whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex items-center gap-1.5">
                      <IconBtn label={`Lihat detail ${s.name}`} onClick={() => onSelect(s._id)}><Eye className="size-4" /></IconBtn>
                      <IconBtn label={`Ubah ${s.name}`} onClick={() => onEdit(s)}><Pencil className="size-4" /></IconBtn>
                      <IconBtn label={`Hapus ${s.name}`} onClick={() => onDelete(s)} disabled={deletingId === s._id} className={DANGER_BTN}><Trash2 className="size-4" /></IconBtn>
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