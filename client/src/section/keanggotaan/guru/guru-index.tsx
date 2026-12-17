import { useMemo, useState } from "react";
import { Download, Menu, Plus, Search } from "lucide-react";
import type { Teacher } from "@shareit/shared";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { Sidebar } from "@/components/Sidebar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TeacherDetailPanel } from "@/features/guru/TeacherDetailPanel";
import { TeacherFormDialog } from "@/features/guru/TeacherFormDialog";
import { TeacherTable } from "@/features/guru/TeacherTable";
import { exportTeachersCsv, GENDERS, type TeacherForm } from "@/features/guru/teacher-ui";
import { getErrMsg, SELECT_CONTENT, SELECT_ITEM, SELECT_TRIGGER } from "@/features/users/user-ui";
import { useTeachers } from "@/hooks/use-teacher";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const ALL = "all";

export default function TeacherIndexPage() {
  const {
    teachers,
    accounts,
    classrooms,
    loading,
    error,
    selectedId,
    setSelectedId,
    deletingId,
    save,
    remove,
    classNameOf,
    accountOf,
  } = useTeachers();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState(ALL);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);
  const [feedback, setFeedback] = useState("");
  const { user,logout } = useAuth();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter(
      (t) =>
        (genderFilter === ALL || t.jenis_kelamin === genderFilter) &&
        (!q || [t.name, t.nip, t.nik, t.no_hp].some((v) => String(v ?? "").toLowerCase().includes(q))),
    );
  }, [teachers, search, genderFilter]);

  const active =
    filtered.find((t) => t._id === selectedId) ??
    teachers.find((t) => t._id === selectedId) ??
    filtered[0] ??
    null;

  const openForm = (t: Teacher | null) => {
    setEditing(t);
    setFormOpen(true);
  };

  const handleSave = async (form: TeacherForm) => {
    setFeedback("");
    await save(editing, form);
    setFeedback(editing ? "Data guru berhasil diperbarui." : "Data guru berhasil ditambahkan.");
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setFeedback("");
    try {
      await remove(deleteTarget);
      setDeleteTarget(null);
      setFeedback("Data guru berhasil dihapus.");
    } catch (err) {
      setDeleteTarget(null);
      setFeedback(getErrMsg(err, "Gagal menghapus data guru."));
    }
  };

  const kpis = [
    { label: "Total guru", value: teachers.length, color: "" },
    {
      label: "Laki-laki",
      value: teachers.filter((t) => t.jenis_kelamin === GENDERS[0]).length,
      color: "text-accent-foreground",
    },
    {
      label: "Perempuan",
      value: teachers.filter((t) => t.jenis_kelamin === GENDERS[1]).length,
      color: "text-foreground",
    },
    {
      label: "Wali kelas",
      value: teachers.filter((t) => Boolean(t.classroomId)).length,
      color: "text-success-text",
    },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        activeMenu="Guru"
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
            <h1 className="text-lg font-extrabold">Data Guru</h1>
            <p className="text-[13px] text-muted-foreground">Kelola data lengkap guru SIM Sekolah</p>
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
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, NIP, NIK, atau no. HP…"
                aria-label="Cari guru"
                className="h-11 pl-10 text-sm"
              />
            </div>

            <Select value={genderFilter} onValueChange={(value) => setGenderFilter(value ?? ALL)}>
              <SelectTrigger aria-label="Filter jenis kelamin" className={cn(SELECT_TRIGGER, "w-[190px] font-medium")}>
                <SelectValue placeholder="Jenis kelamin">
                  {genderFilter === ALL ? "Semua jenis kelamin" : genderFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className={SELECT_CONTENT}>
                <SelectItem value={ALL} className={SELECT_ITEM}>
                  Semua jenis kelamin
                </SelectItem>
                {GENDERS.map((g) => (
                  <SelectItem key={g} value={g} className={SELECT_ITEM}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            {/* <Button
              type="button"
              variant="outline"
              onClick={() => exportTeachersCsv(filtered, accountOf, classNameOf)}
              disabled={loading || filtered.length === 0}
              className="h-11 gap-2 px-4 text-sm font-semibold"
            >
              <Download className="size-4" aria-hidden />
              Ekspor
            </Button> */}
            <Button type="button" onClick={() => openForm(null)} className="h-11 gap-2 px-4 text-sm font-bold rounded-lg">
              <Plus className="size-4" aria-hidden />
              Tambah Guru
            </Button>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-xl border bg-card p-4">
              <p className="text-[13px] text-muted-foreground">{k.label}</p>
              <p className={cn("mt-1 text-2xl font-extrabold tabular-nums", k.color)}>{k.value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-4 2xl:grid-cols-[1.9fr_1fr]">
          <TeacherTable
            teachers={filtered}
            loading={loading}
            activeId={active?._id ?? ""}
            deletingId={deletingId}
            classNameOf={classNameOf}
            onSelect={setSelectedId}
            onEdit={(t) => openForm(t)}
            onDelete={(t) => setDeleteTarget(t)}
          />
          <TeacherDetailPanel
            teacher={active}
            loading={loading}
            deletingId={deletingId}
            className={active?.classroomId ? classNameOf?.(active.classroomId) : ""}
            account={active ? accountOf(active.userId) : undefined}
            onEdit={(t) => openForm(t)}
            onDelete={(t) => setDeleteTarget(t)}
          />
        </section>

        <TeacherFormDialog
          open={formOpen}
          editing={editing}
          accounts={accounts}
          classrooms={classrooms}
          onOpenChange={setFormOpen}
          onSubmit={handleSave}
        />

        <ConfirmDeleteDialog
          open={deleteTarget !== null}
          title="Hapus data guru?"
          name={deleteTarget?.name}
          busy={deletingId !== null}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
    </div>
  );
}