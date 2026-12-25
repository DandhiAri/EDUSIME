import { useMemo, useState } from "react";
import { Download, Menu, Plus, Search } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StudentDetailPanel } from "@/features/siswa/StudentDetailPanel";
import { StudentFormDialog } from "@/features/siswa/StudentFormDialog";
import { StudentTable } from "@/features/siswa/StudentTable";
import { GENDERS, exportStudentsCsv } from "@/features/siswa/student-ui";
import {
  SELECT_CONTENT,
  SELECT_ITEM,
  SELECT_TRIGGER,
} from "@/features/users/user-ui";
import { useStudents } from "@/hooks/use-student";
import { cn } from "@/lib/utils";
import type { Student } from "@shareit/shared";
import { useAuth } from "@/context/AuthContext";

const ALL = "all";

export default function StudentIndexPage() {
  const {
    students,
    classrooms,
    accounts,
    loading,
    error,
    selectedId,
    setSelectedId,
    deletingId,
    save,
    remove,
    classNameOf,
    accountOf,
  } = useStudents();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState(ALL);
  const [genderFilter, setGenderFilter] = useState(ALL);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const { user, logout } = useAuth()

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter(
      (s) =>
        (classFilter === ALL || s.classroomId === classFilter) &&
        (genderFilter === ALL || s.jenis_kelamin === genderFilter) &&
        (!q ||
          [s.name, s.nis, s.nisn, s.no_hp].some((v) =>
            v.toLowerCase().includes(q),
          )),
    );
  }, [students, search, classFilter, genderFilter]);

  const active =
    filtered.find((s) => s._id === selectedId) ??
    students.find((s) => s._id === selectedId) ??
    filtered[0] ??
    null;
  const openForm = (s: Student | null) => {
    setEditing(s);
    setFormOpen(true);
  };

  const kpis = [
    { label: "Total siswa", value: students.length, color: "" },
    {
      label: "Laki-laki",
      value: students.filter((s) => s.jenis_kelamin === GENDERS[0]).length,
      color: "text-accent-foreground",
    },
    {
      label: "Perempuan",
      value: students.filter((s) => s.jenis_kelamin === GENDERS[1]).length,
      color: "text-foreground",
    },
    {
      label: "Kelas terisi",
      value: new Set(students.map((s) => s.classroomId)).size,
      color: "text-success-text",
    },
  ];
  const classLabel =
    classFilter === ALL ? "Semua kelas" : classNameOf(classFilter);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        activeMenu="Siswa"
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
            <h1 className="text-lg font-extrabold">Data Siswa</h1>
            <p className="text-[13px] text-muted-foreground">
              Kelola data lengkap siswa SIM Sekolah
            </p>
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

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, NIS, NISN, atau no. HP…"
                aria-label="Cari siswa"
                className="h-11 pl-10 text-sm"
              />
            </div>
            <Select
              value={classFilter}
              onValueChange={(value) => setClassFilter(value ?? ALL)}
            >
              <SelectTrigger
                aria-label="Filter kelas"
                className={cn(SELECT_TRIGGER, "w-[160px] font-medium")}
              >
                <SelectValue placeholder="Kelas">{classLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent className={SELECT_CONTENT}>
                <SelectItem value={ALL} className={SELECT_ITEM}>
                  Semua kelas
                </SelectItem>
                {classrooms.map((c) => (
                  <SelectItem key={c._id} value={c._id} className={SELECT_ITEM}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={genderFilter}
              onValueChange={(value) => setGenderFilter(value ?? ALL)}
            >
              <SelectTrigger
                aria-label="Filter jenis kelamin"
                className={cn(SELECT_TRIGGER, "w-[190px] font-medium")}
              >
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
              onClick={() => exportStudentsCsv(filtered, classNameOf)}
              disabled={loading || filtered.length === 0}
              className="h-11 gap-2 px-4 text-sm font-semibold"
            >
              <Download className="size-4" aria-hidden />
              Ekspor
            </Button> */}
            <Button
              type="button"
              onClick={() => openForm(null)}
              className="h-11 gap-2 px-4 text-sm font-bold rounded-lg"
            >
              <Plus className="size-4" aria-hidden />
              Tambah Siswa
            </Button>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-xl border bg-card p-4">
              <p className="text-[13px] text-muted-foreground">{k.label}</p>
              <p
                className={cn(
                  "mt-1 text-2xl font-extrabold tabular-nums",
                  k.color,
                )}
              >
                {k.value}
              </p>
            </div>
          ))}
        </section>

        <section className="grid gap-4 2xl:grid-cols-[1.9fr_1fr]">
          <StudentTable
            students={filtered}
            loading={loading}
            activeId={active?._id ?? ""}
            deletingId={deletingId}
            classNameOf={classNameOf}
            onSelect={setSelectedId}
            onEdit={openForm}
            onDelete={setDeleteTarget}
          />
          <StudentDetailPanel
            student={active}
            loading={loading}
            deletingId={deletingId}
            className={active ? classNameOf(active.classroomId) : ""}
            account={active ? accountOf(active.userId) : undefined}
            onEdit={openForm}
            onDelete={setDeleteTarget}
          />
        </section>

        <StudentFormDialog
          open={formOpen}
          editing={editing}
          classrooms={classrooms}
          accounts={accounts}
          onOpenChange={setFormOpen}
          onSubmit={(f) => save(editing, f)}
        />
        <ConfirmDeleteDialog
          open={deleteTarget !== null}
          title="Hapus data siswa?"
          name={deleteTarget?.name}
          busy={deletingId !== null}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={async () => {
            if (deleteTarget) {
              await remove(deleteTarget);
              setDeleteTarget(null);
            }
          }}
        />
      </div>
    </div>
  );
}
