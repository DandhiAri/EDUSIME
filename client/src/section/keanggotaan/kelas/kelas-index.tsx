import { useEffect, useMemo, useState } from "react";
import { Menu, Plus, Search } from "lucide-react";
import type { Classroom } from "@shareit/shared";
import { Sidebar } from "@/components/Sidebar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrMsg } from "@/features/users/user-ui";
import { ClassroomFormDialog } from "@/features/kelas/ClassroomFormDialog";
import { ClassroomTable } from "@/features/kelas/ClassroomTable";
import {
  getClassroomId,
  type ClassroomForm,
} from "@/features/kelas/classroom-ui";
import { useClassrooms } from "@/hooks/use-classroom";
import { ConfirmDeleteDialog } from "#components/ConfirmDeleteDialog";
import { useAuth } from "@/context/AuthContext";

export default function ClassroomIndexPage() {
  const {
    classrooms,
    loading,
    error,
    selectedId,
    setSelectedId,
    deletingId,
    save,
    remove,
  } = useClassrooms();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Classroom | null>(null);
  const [feedback, setFeedback] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Classroom | null>(null);
  const { user,logout } = useAuth();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return classrooms;
    return classrooms.filter((c) => {
      const id = getClassroomId(c).toLowerCase();
      const name = String(c.name ?? "").toLowerCase();
      return name.includes(q) || id.includes(q);
    });
  }, [classrooms, query]);

  useEffect(() => {
    if (!filtered.length) {
      setSelectedId("");
      return;
    }
    if (!filtered.some((c) => getClassroomId(c) === selectedId)) {
      setSelectedId(getClassroomId(filtered[0]));
    }
  }, [filtered, selectedId, setSelectedId]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (classroom: Classroom) => {
    setEditing(classroom);
    setDialogOpen(true);
  };

  const handleSubmit = async (form: ClassroomForm) => {
    setFeedback("");
    await save(editing, form);
    setFeedback(
      editing
        ? "Data kelas berhasil diperbarui."
        : "Data kelas berhasil ditambahkan.",
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = getClassroomId(deleteTarget);
    if (!id) {
      setDeleteTarget(null);
      return;
    }

    setFeedback("");
    try {
      await remove(deleteTarget);
      setDeleteTarget(null);
      setFeedback("Data kelas berhasil dihapus.");
    } catch (err) {
      setDeleteTarget(null);
      setFeedback(getErrMsg(err, "Gagal menghapus data kelas."));
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        activeMenu="Kelas"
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
            <h1 className="text-lg font-extrabold">Data Kelas</h1>
            <p className="text-[13px] text-muted-foreground">
              Kelola data kelas untuk penempatan siswa SIM Sekolah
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

        {feedback && !error && (
          <Alert role="status" className="rounded-xl">
            <AlertDescription>{feedback}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama kelas…"
              aria-label="Cari kelas"
              className="h-11 pl-10 text-sm"
            />
          </div>

          <Button
            type="button"
            onClick={openCreate}
            className="h-11 gap-2 px-4 text-sm font-bold rounded-lg"
          >
            <Plus className="size-4" aria-hidden />
            Tambah Kelas
          </Button>
        </div>

        <ClassroomTable
          classrooms={filtered}
          loading={loading}
          activeId={selectedId}
          deletingId={deletingId}
          onSelect={setSelectedId}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
        />
        <ConfirmDeleteDialog
          open={deleteTarget !== null}
          title="Hapus data siswa?"
          name={deleteTarget?.name}
          busy={deletingId !== null}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleConfirmDelete()}
        />

        <ClassroomFormDialog
          open={dialogOpen}
          editing={editing}
          onOpenChange={setDialogOpen}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
