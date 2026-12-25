import { Loader2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DANGER_BTN, getInitials } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";
import type { Classroom } from "@shareit/shared";

const TH = "text-[11px] uppercase tracking-wider whitespace-nowrap";
const HEAD = ["Nama Kelas"];

interface Props {
    classrooms: Classroom[];
    loading: boolean;
    activeId: string;
    deletingId: string | null;
    onSelect: (id: string) => void;
    onEdit: (c: Classroom) => void;
    onDelete: (c: Classroom) => void;
}

function IconBtn({label, className, children, ...p}: React.ComponentProps<typeof Button> & {label: string}) {
    return <Button type="button" variant="outline" size="icon" aria-label={label} className={cn("size-10", className)} {...p}>{children}</Button>;
}

export function ClassroomTable({ classrooms, loading, activeId, deletingId, onSelect, onEdit, onDelete }: Props) {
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
                        <TableRow><TableCell colSpan={span} className="py-10 text-center text-muted-foreground"><span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin"/> Memuat data...</span></TableCell></TableRow>
                    ) : classrooms.length === 0 ? (
                        <TableRow><TableCell colSpan={span} className="py-8 text-center text-muted-foreground">Tidak ada kelas yang cocok dengan filter.</TableCell></TableRow>
                    ) : (
                        classrooms.map((c) => {
                            const selected = c._id === activeId;
                            return (
                                <TableRow key={c._id} data-state={selected ? "selected" : undefined} onClick={() => onSelect(c._id)} className={cn("cursor-pointer", selected && "bg-primary/10 hover:bg-primary/15")}>
                                    <TableCell className="whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{getInitials(c.name)}</span>
                                            <div><p className="font-bold">{c.name}</p></div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                                        <div className="inline-flex items-center gap-1.5">
                                            <IconBtn label="Edit" className={"rounded-lg"} onClick={() => onEdit(c)}><Pencil className="size-4"/></IconBtn>
                                            <IconBtn label="Hapus" onClick={() => onDelete(c)} className={DANGER_BTN} disabled={deletingId === c._id}><Trash2 className="size-4"/></IconBtn>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>
        </div>
    )
}