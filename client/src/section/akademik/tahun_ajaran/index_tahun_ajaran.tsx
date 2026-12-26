import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Download, Menu, Plus, Search } from "lucide-react";
import type { CreateSchoolYearInput, SchoolYear, UpdateSchoolYearInput } from "@shareit/shared";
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
import { createSchoolYear, deleteSchoolYear, getSchoolYears, updateSchoolYear } from "@/api/school-year";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const SEMESTERS = ["Ganjil", "Genap"];

function dateValue(value: string) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

function formatDate(value: string) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" }).format(date);
}

export default function SchoolYearIndexPage() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [schoolYears, setSchoolYears] = useState<SchoolYear[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolYear | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SchoolYear | null>(null);
  const [tahun, setTahun] = useState("");
  const [semester, setSemester] = useState("Ganjil");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setSchoolYears(await getSchoolYears());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data tahun ajaran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const openForm = (item: SchoolYear | null) => {
    setEditing(item);
    setTahun(item?.tahun ?? "");
    setSemester(item?.semester ?? "Ganjil");
    setTanggalMulai(item ? dateValue(item.tanggal_mulai) : "");
    setTanggalSelesai(item ? dateValue(item.tanggal_selesai) : "");
    setFeedback("");
    setFormOpen(true);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schoolYears.filter((item) =>
      (semesterFilter === "all" || item.semester === semesterFilter) &&
      (!q || [item.tahun, item.semester].some((value) => String(value).toLowerCase().includes(q))),
    );
  }, [schoolYears, search, semesterFilter]);

  const now = Date.now();
  const isActive = (item: SchoolYear) => {
    const start = new Date(item.tanggal_mulai).getTime();
    const end = new Date(item.tanggal_selesai).getTime();
    return !Number.isNaN(start) && !Number.isNaN(end) && now >= start && now <= end;
  };

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setFeedback("");

    if (!tahun.trim() || !semester || !tanggalMulai || !tanggalSelesai) {
      setError("Semua field wajib diisi.");
      return;
    }
    if (new Date(tanggalSelesai).getTime() <= new Date(tanggalMulai).getTime()) {
      setError("Tanggal selesai harus setelah tanggal mulai.");
      return;
    }

    const payload = {
      tahun: tahun.trim(),
      semester,
      tanggal_mulai: tanggalMulai,
      tanggal_selesai: tanggalSelesai,
    };

    setSaving(true);
    try {
      if (editing) {
        await updateSchoolYear(editing._id, payload as unknown as UpdateSchoolYearInput);
        setFeedback("Data tahun ajaran berhasil diperbarui.");
      } else {
        await createSchoolYear(payload as unknown as CreateSchoolYearInput);
        setFeedback("Data tahun ajaran berhasil ditambahkan.");
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan data tahun ajaran.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget._id);
    setError("");
    setFeedback("");
    try {
      await deleteSchoolYear(deleteTarget._id);
      setDeleteTarget(null);
      setFeedback("Data tahun ajaran berhasil dihapus.");
      await load();
    } catch (err) {
      setDeleteTarget(null);
      setError(err instanceof Error ? err.message : "Gagal menghapus data tahun ajaran.");
    } finally {
      setDeletingId(null);
    }
  };

  const exportCsv = () => {
    const rows = [["Tahun Ajaran", "Semester", "Tanggal Mulai", "Tanggal Selesai"], ...filtered.map((item) => [item.tahun, item.semester, formatDate(item.tanggal_mulai), formatDate(item.tanggal_selesai)])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "tahun-ajaran.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    { label: "Total tahun ajaran", value: schoolYears.length },
    { label: "Semester ganjil", value: schoolYears.filter((item) => item.semester === "Ganjil").length },
    { label: "Semester genap", value: schoolYears.filter((item) => item.semester === "Genap").length },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} user={user} onLogout={logout} settingsHref="/settings" />

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <header className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
          <Button type="button" variant="outline" size="icon" onClick={() => setMobileOpen(true)} aria-label="Buka menu navigasi" className="size-11 md:hidden"><Menu className="size-5" /></Button>
          <div>
            <h1 className="text-lg font-extrabold">Data Tahun Ajaran</h1>
            <p className="text-[13px] text-muted-foreground">Kelola periode tahun ajaran dan semester</p>
          </div>
        </header>

        {error && <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-[13px] font-semibold text-destructive-text">{error}</div>}
        {feedback && !error && <Alert role="status" className="rounded-xl"><AlertDescription>{feedback}</AlertDescription></Alert>}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari tahun ajaran atau semester…" aria-label="Cari tahun ajaran" className="h-11 pl-10 text-sm" />
            </div>
            <select value={semesterFilter} onChange={(event) => setSemesterFilter(event.target.value)} aria-label="Filter semester" className="h-11 rounded-md border border-input bg-background px-3 text-sm font-medium">
              <option value="all">Semua semester</option>
              {SEMESTERS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0} className="h-11 gap-2 px-4 text-sm font-semibold"><Download className="size-4" aria-hidden />Ekspor</Button>
            <Button type="button" onClick={() => openForm(null)} className="h-11 gap-2 px-4 text-sm font-bold"><Plus className="size-4" aria-hidden />Tambah Tahun Ajaran</Button>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {kpis.map((item) => (
            <div key={item.label} className="rounded-xl border bg-card p-4">
              <p className="text-[13px] text-muted-foreground">{item.label}</p>
              <p className={cn("mt-1 text-2xl font-extrabold tabular-nums")}>{item.value}</p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tahun Ajaran</TableHead>
                <TableHead>Semester</TableHead>
                <TableHead>Tanggal Mulai</TableHead>
                <TableHead>Tanggal Selesai</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">Memuat data…</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">Belum ada data tahun ajaran.</TableCell></TableRow>
              ) : filtered.map((item) => (
                <TableRow key={item._id}>
                  <TableCell className="font-bold">{item.tahun}</TableCell>
                  <TableCell>{item.semester}</TableCell>
                  <TableCell>{formatDate(item.tanggal_mulai)}</TableCell>
                  <TableCell>{formatDate(item.tanggal_selesai)}</TableCell>
                  <TableCell>
                    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-bold", isActive(item) ? "bg-success/15 text-success-text" : "bg-muted text-muted-foreground")}>{isActive(item) ? "Aktif" : "Tidak aktif"}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => openForm(item)}>Edit</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => setDeleteTarget(item)} className="text-destructive-text">Hapus</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <Dialog open={formOpen} onOpenChange={(open) => !saving && setFormOpen(open)}>
          <DialogContent className="rounded-2xl border bg-card p-6 sm:max-w-lg">
            <DialogHeader><DialogTitle>{editing ? "Edit Tahun Ajaran" : "Tambah Tahun Ajaran"}</DialogTitle></DialogHeader>
            <form onSubmit={submitForm} className="grid gap-4">
              <label className="grid gap-1.5 text-sm font-semibold">Tahun Ajaran
                <Input value={tahun} onChange={(event) => setTahun(event.target.value)} placeholder="Contoh: 2025/2026" required />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold">Semester
                <select value={semester} onChange={(event) => setSemester(event.target.value)} className="h-11 rounded-md border border-input bg-background px-3 text-sm">
                  {SEMESTERS.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-semibold">Tanggal Mulai
                  <Input type="date" value={tanggalMulai} onChange={(event) => setTanggalMulai(event.target.value)} required />
                </label>
                <label className="grid gap-1.5 text-sm font-semibold">Tanggal Selesai
                  <Input type="date" value={tanggalSelesai} onChange={(event) => setTanggalSelesai(event.target.value)} required />
                </label>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" disabled={saving} onClick={() => setFormOpen(false)}>Batal</Button>
                <Button type="submit" disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <ConfirmDeleteDialog open={deleteTarget !== null} title="Hapus tahun ajaran?" name={deleteTarget ? `${deleteTarget.tahun} - ${deleteTarget.semester}` : ""} busy={deletingId !== null} onCancel={() => setDeleteTarget(null)} onConfirm={() => void confirmDelete()} />
      </div>
    </div>
  );
}
