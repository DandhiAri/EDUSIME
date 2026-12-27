import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Download, Menu, Plus, Search } from "lucide-react";
import type {
  CreateScheduleInput,
  Classroom,
  Schedule,
  Subject,
  Teacher,
  UpdateScheduleInput,
} from "@shareit/shared";
import { getClassrooms } from "@/api/classroom";
import { createSchedule, deleteSchedule, getSchedules, updateSchedule } from "@/api/schedule";
import { getSubjects } from "@/api/subject";
import { getTeachers } from "@/api/teacher";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { Sidebar } from "@/components/Sidebar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/context/AuthContext";
import { downloadCsv } from "@/lib/csv";

const DAYS = ["senin", "selasa", "rabu", "kamis", "jumat", "sabtu"] as const;
const DAY_LABEL: Record<(typeof DAYS)[number], string> = {
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
};

export default function ScheduleIndexPage() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);

  const [classroomId, setClassroomId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [day, setDay] = useState<(typeof DAYS)[number]>("senin");
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("08:00");
  const [room, setRoom] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [nextSchedules, rawClassrooms, nextSubjects, rawTeachers] = await Promise.all([
        getSchedules(),
        getClassrooms().catch(() => []),
        getSubjects().catch(() => []),
        getTeachers().catch(() => ({ data: [] })),
      ]);
      const classroomList = Array.isArray(rawClassrooms)
        ? rawClassrooms
        : ((rawClassrooms as unknown as { data?: Classroom[] })?.data ?? []);
      const teacherList = Array.isArray(rawTeachers)
        ? rawTeachers
        : ((rawTeachers as unknown as { data?: Teacher[] })?.data ?? []);
      setSchedules(Array.isArray(nextSchedules) ? nextSchedules : []);
      setClassrooms(classroomList);
      setSubjects(Array.isArray(nextSubjects) ? nextSubjects : []);
      setTeachers(teacherList);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data jadwal pelajaran.");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadData(); }, []);

  const classroomName = useCallback((id: string) => classrooms.find((item) => item._id === id)?.name ?? id, [classrooms]);
  const subjectName = useCallback((id: string) => subjects.find((item) => item._id === id)?.name ?? id, [subjects]);
  const teacherName = useCallback((id: string) => teachers.find((item) => item._id === id)?.name ?? id, [teachers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schedules.filter((item) => {
      const matchesDay = dayFilter === "all" || item.day === dayFilter;
      const matchesSearch = !q || [
        classroomName(item.classroomId),
        subjectName(item.subjectId),
        teacherName(item.teacherId),
        item.room,
        DAY_LABEL[item.day],
      ].some((value) => String(value).toLowerCase().includes(q));
      return matchesDay && matchesSearch;
    });
  }, [schedules, search, dayFilter, classroomName, subjectName, teacherName]);

  const openForm = (item: Schedule | null) => {
    setEditing(item);
    setClassroomId(item?.classroomId ?? "");
    setSubjectId(item?.subjectId ?? "");
    setTeacherId(item?.teacherId ?? "");
    setDay(item?.day ?? "senin");
    setStartTime(item?.start_time ?? "07:00");
    setEndTime(item?.end_time ?? "08:00");
    setRoom(item?.room ?? "");
    setError("");
    setFeedback("");
    setFormOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setFeedback("");
    if (!classroomId || !subjectId || !teacherId || !room || !startTime || !endTime) {
      setError("Semua field wajib diisi.");
      return;
    }
    if (endTime <= startTime) {
      setError("Jam selesai harus lebih akhir dari jam mulai.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const payload: UpdateScheduleInput = { day, start_time: startTime, end_time: endTime, room };
        await updateSchedule(editing._id, payload);
        setFeedback("Jadwal pelajaran berhasil diperbarui.");
      } else {
        const payload: CreateScheduleInput = {
          classroomId,
          subjectId,
          teacherId,
          day,
          start_time: startTime,
          end_time: endTime,
          room,
        };
        await createSchedule(payload);
        setFeedback("Jadwal pelajaran berhasil ditambahkan.");
      }
      setFormOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan jadwal pelajaran.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    setFeedback("");
    try {
      await deleteSchedule(deleteTarget._id);
      setDeleteTarget(null);
      setFeedback("Jadwal pelajaran berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus jadwal pelajaran.");
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    downloadCsv("data-jadwal-pelajaran.csv", [
      ["Hari", "Jam Mulai", "Jam Selesai", "Kelas", "Mata Pelajaran", "Guru", "Ruangan"],
      ...filtered.map((item) => [
        DAY_LABEL[item.day], item.start_time, item.end_time,
        classroomName(item.classroomId), subjectName(item.subjectId),
        teacherName(item.teacherId), item.room,
      ]),
    ]);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)} user={user} onLogout={logout} settingsHref="/settings" />
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <header className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
          <Button type="button" variant="outline" size="icon" onClick={() => setMobileOpen(true)} aria-label="Buka menu navigasi" className="size-11 md:hidden"><Menu className="size-5" /></Button>
          <div><h1 className="text-lg font-extrabold">Jadwal Pelajaran</h1><p className="text-[13px] text-muted-foreground">Kelola jadwal kelas, mata pelajaran, guru, dan ruangan</p></div>
        </header>

        {error && <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-[13px] font-semibold text-destructive-text">{error}</div>}
        {feedback && !error && <Alert role="status" className="rounded-xl"><AlertDescription>{feedback}</AlertDescription></Alert>}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-[360px]">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari kelas, mata pelajaran, guru, atau ruangan…" aria-label="Cari jadwal pelajaran" className="h-11 pl-10 text-sm" />
            </div>
            <select value={dayFilter} onChange={(event) => setDayFilter(event.target.value)} aria-label="Filter hari" className="h-11 rounded-md border border-input bg-background px-3 text-sm">
              <option value="all">Semua hari</option>{DAYS.map((item) => <option key={item} value={item}>{DAY_LABEL[item]}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0} className="h-11 gap-2 px-4 text-sm font-semibold"><Download className="size-4" aria-hidden />Ekspor</Button>
            <Button type="button" onClick={() => openForm(null)} className="h-11 gap-2 px-4 text-sm font-bold"><Plus className="size-4" aria-hidden />Tambah Jadwal</Button>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border bg-card p-4"><p className="text-[13px] text-muted-foreground">Total jadwal</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{schedules.length}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-[13px] text-muted-foreground">Kelas</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{classrooms.length}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-[13px] text-muted-foreground">Mata pelajaran</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{subjects.length}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-[13px] text-muted-foreground">Hasil pencarian</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{filtered.length}</p></div>
        </section>

        <section className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader><TableRow><TableHead>Hari</TableHead><TableHead>Waktu</TableHead><TableHead>Kelas</TableHead><TableHead>Mata Pelajaran</TableHead><TableHead>Guru</TableHead><TableHead>Ruangan</TableHead><TableHead className="text-right">Aksi</TableHead></TableRow></TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">Memuat data…</TableCell></TableRow>
              : filtered.length === 0 ? <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">Belum ada jadwal pelajaran.</TableCell></TableRow>
              : filtered.map((item) => <TableRow key={item._id}>
                  <TableCell className="font-semibold">{DAY_LABEL[item.day]}</TableCell>
                  <TableCell>{item.start_time} - {item.end_time}</TableCell>
                  <TableCell className="font-bold">{classroomName(item.classroomId)}</TableCell>
                  <TableCell>{subjectName(item.subjectId)}</TableCell>
                  <TableCell>{teacherName(item.teacherId)}</TableCell>
                  <TableCell>{item.room}</TableCell>
                  <TableCell className="text-right"><div className="flex justify-end gap-2"><Button type="button" variant="outline" size="sm" onClick={() => openForm(item)}>Edit</Button><Button type="button" variant="outline" size="sm" onClick={() => setDeleteTarget(item)} className="text-destructive-text">Hapus</Button></div></TableCell>
                </TableRow>)}
            </TableBody>
          </Table>
        </section>

        <Dialog open={formOpen} onOpenChange={(open) => !saving && setFormOpen(open)}>
          <DialogContent className="rounded-2xl border bg-card p-6 sm:max-w-lg"><DialogHeader><DialogTitle>{editing ? "Edit Jadwal Pelajaran" : "Tambah Jadwal Pelajaran"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <label className="grid gap-1.5 text-sm font-semibold">Hari<select value={day} onChange={(event) => setDay(event.target.value as (typeof DAYS)[number])} className="h-11 rounded-md border border-input bg-background px-3" required>{DAYS.map((item) => <option key={item} value={item}>{DAY_LABEL[item]}</option>)}</select></label>
              <div className="grid grid-cols-2 gap-3"><label className="grid gap-1.5 text-sm font-semibold">Jam Mulai<Input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required /></label><label className="grid gap-1.5 text-sm font-semibold">Jam Selesai<Input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required /></label></div>
              <label className="grid gap-1.5 text-sm font-semibold">Kelas<select value={classroomId} onChange={(event) => setClassroomId(event.target.value)} className="h-11 rounded-md border border-input bg-background px-3" disabled={Boolean(editing)} required><option value="">Pilih kelas</option>{classrooms.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
              <label className="grid gap-1.5 text-sm font-semibold">Mata Pelajaran<select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className="h-11 rounded-md border border-input bg-background px-3" disabled={Boolean(editing)} required><option value="">Pilih mata pelajaran</option>{subjects.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
              <label className="grid gap-1.5 text-sm font-semibold">Guru<select value={teacherId} onChange={(event) => setTeacherId(event.target.value)} className="h-11 rounded-md border border-input bg-background px-3" disabled={Boolean(editing)} required><option value="">Pilih guru</option>{teachers.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
              <label className="grid gap-1.5 text-sm font-semibold">Ruangan<Input value={room} onChange={(event) => setRoom(event.target.value)} placeholder="Contoh: Ruang 101" required /></label>
              <DialogFooter><Button type="button" variant="outline" disabled={saving} onClick={() => setFormOpen(false)}>Batal</Button><Button type="submit" disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <ConfirmDeleteDialog open={deleteTarget !== null} title="Hapus jadwal pelajaran?" name={deleteTarget ? `${DAY_LABEL[deleteTarget.day]} - ${subjectName(deleteTarget.subjectId)}` : undefined} busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => void handleDelete()} />
      </div>
    </div>
  );
}
