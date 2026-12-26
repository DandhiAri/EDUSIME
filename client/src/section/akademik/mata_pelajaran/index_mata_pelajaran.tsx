import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Download, Menu, Plus, Search } from "lucide-react";
import type { CreateSubjectInput, Subject } from "@shareit/shared";
import { createSubject, deleteSubject, getSubjects, updateSubject } from "@/api/subject";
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

export default function SubjectIndexPage() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [kkm, setKkm] = useState("");

  const loadSubjects = async () => {
    try {
      const nextSubjects = await getSubjects();
      setSubjects(nextSubjects);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data mata pelajaran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getSubjects()
      .then((nextSubjects) => {
        if (!active) return;
        setSubjects(nextSubjects);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat data mata pelajaran.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return subjects.filter((subject) =>
      !query || [subject.code, subject.name, subject.kkm].some((value) => value.toLowerCase().includes(query)),
    );
  }, [subjects, search]);

  const openForm = (subject: Subject | null) => {
    setEditing(subject);
    setCode(subject?.code ?? "");
    setName(subject?.name ?? "");
    setKkm(subject?.kkm ?? "");
    setError("");
    setFeedback("");
    setFormOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setFeedback("");

    const payload: CreateSubjectInput = {
      code: code.trim(),
      name: name.trim(),
      kkm: kkm.trim(),
    };
    if (!payload.code || !payload.name || !payload.kkm) {
      setError("Kode, nama, dan KKM wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await updateSubject(editing._id, payload);
        setFeedback("Mata pelajaran berhasil diperbarui.");
      } else {
        await createSubject(payload);
        setFeedback("Mata pelajaran berhasil ditambahkan.");
      }
      setFormOpen(false);
      await loadSubjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan mata pelajaran.");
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
      await deleteSubject(deleteTarget._id);
      setDeleteTarget(null);
      setFeedback("Mata pelajaran berhasil dihapus.");
      await loadSubjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus mata pelajaran.");
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    downloadCsv("data-mata-pelajaran.csv", [
      ["Kode", "Nama Mata Pelajaran", "KKM"],
      ...filtered.map((subject) => [subject.code, subject.name, subject.kkm]),
    ]);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        user={user}
        onLogout={logout}
        settingsHref="/settings"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <header className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu navigasi"
            className="size-11 md:hidden"
          >
            <Menu className="size-5" />
          </Button>
          <div>
            <h1 className="text-lg font-extrabold">Data Mata Pelajaran</h1>
            <p className="text-[13px] text-muted-foreground">Kelola mata pelajaran dan nilai KKM</p>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-[13px] font-semibold text-destructive-text"
          >
            {error}
          </div>
        )}
        {feedback && !error && (
          <Alert role="status" className="rounded-xl">
            <AlertDescription>{feedback}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-[360px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode, nama, atau KKM…"
              aria-label="Cari mata pelajaran"
              className="h-11 pl-10 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={exportCsv}
              disabled={loading || filtered.length === 0}
              className="h-11 gap-2 px-4 text-sm font-semibold"
            >
              <Download className="size-4" aria-hidden />
              Ekspor
            </Button>
            <Button type="button" onClick={() => openForm(null)} className="h-11 gap-2 px-4 text-sm font-bold">
              <Plus className="size-4" aria-hidden />
              Tambah Mata Pelajaran
            </Button>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <div className="rounded-xl border bg-card p-4">
            <p className="text-[13px] text-muted-foreground">Total mata pelajaran</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">{subjects.length}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-[13px] text-muted-foreground">Rata-rata KKM</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">
              {subjects.length
                ? (subjects.reduce((total, subject) => total + (Number(subject.kkm) || 0), 0) / subjects.length).toFixed(1)
                : "0"}
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-[13px] text-muted-foreground">Hasil pencarian</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">{filtered.length}</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Mata Pelajaran</TableHead>
                <TableHead>KKM</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    Memuat data…
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    {search ? "Mata pelajaran tidak ditemukan." : "Belum ada data mata pelajaran."}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((subject) => (
                  <TableRow key={subject._id}>
                    <TableCell className="font-semibold">{subject.code}</TableCell>
                    <TableCell className="font-bold">{subject.name}</TableCell>
                    <TableCell>{subject.kkm}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => openForm(subject)}>
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteTarget(subject)}
                          className="text-destructive-text"
                        >
                          Hapus
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </section>

        <Dialog open={formOpen} onOpenChange={(open) => !saving && setFormOpen(open)}>
          <DialogContent className="rounded-2xl border bg-card p-6 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <label className="grid gap-1.5 text-sm font-semibold">
                Kode Mata Pelajaran
                <Input value={code} onChange={(event) => setCode(event.target.value)} required />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold">
                Nama Mata Pelajaran
                <Input value={name} onChange={(event) => setName(event.target.value)} required />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold">
                KKM
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={kkm}
                  onChange={(event) => setKkm(event.target.value)}
                  required
                />
              </label>
              <DialogFooter>
                <Button type="button" variant="outline" disabled={saving} onClick={() => setFormOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Menyimpan…" : "Simpan"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <ConfirmDeleteDialog
          open={deleteTarget !== null}
          title="Hapus mata pelajaran?"
          name={deleteTarget?.name}
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      </div>
    </div>
  );
}
