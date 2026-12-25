import { useMemo, useState } from "react";
import { Menu, Plus, Search } from "lucide-react";
import type { Role, User } from "@shareit/shared";
import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUsers } from "@/hooks/use-users";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { UserDetailPanel } from "@/features/users/UserDetailPanel";
import { UserFormDialog } from "@/features/users/UserFormDialog";
import { UserTable } from "@/features/users/UserTable";
import { ROLE_FILTER_LABEL, SELECT_CONTENT, SELECT_ITEM, SELECT_TRIGGER, getId } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

export default function UserIndexPage() {
  const { users, loading, error, selectedId, setSelectedId, deletingId, save, remove } = useUsers();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const { user, logout } = useAuth();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => (roleFilter === "all" || u.role === roleFilter) &&
      (!q || [u.name, u.email, u.number_phone].some((v) => v.toLowerCase().includes(q))));
  }, [users, search, roleFilter]);

  const active = filtered.find((u) => getId(u) === selectedId) ?? users.find((u) => getId(u) === selectedId) ?? filtered[0] ?? null;

  const kpis = [
    { label: "Total akun", value: users.length, color: "" },
    { label: "Admin", value: users.filter((u) => u.role === "admin").length, color: "text-accent-foreground" },
    { label: "Guru", value: users.filter((u) => u.role === "guru").length, color: "text-foreground" },
    { label: "Siswa", value: users.filter((u) => u.role === "siswa").length, color: "text-success-text" },
  ];

  const openForm = (u: User | null) => { setEditing(u); setFormOpen(true); };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} activeMenu="User" user={user} onLogout={logout} settingsHref="/settings"/>

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <header className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
          <Button type="button" variant="outline" size="icon" onClick={() => setMobileOpen(true)} aria-label="Buka menu navigasi" className="size-11 md:hidden"><Menu className="size-5" /></Button>
          <div>
            <h1 className="text-lg font-extrabold">Manajemen Akun User</h1>
            <p className="text-[13px] text-muted-foreground">Kelola akun Admin, Guru, dan Siswa SIM Sekolah</p>
          </div>
        </header>

        {error && <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-[13px] font-semibold text-destructive-text">{error}</div>}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, email, atau no. HP…" aria-label="Cari akun user" className="h-11 pl-10 text-sm" />
            </div>
            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as "all" | Role)}>
              <SelectTrigger aria-label="Filter role akun" className={cn(SELECT_TRIGGER, "w-[170px] font-medium")}>
                <SelectValue placeholder="Pilih role">{ROLE_FILTER_LABEL[roleFilter]}</SelectValue>
              </SelectTrigger>
              <SelectContent className={SELECT_CONTENT}>
                {(Object.keys(ROLE_FILTER_LABEL) as ("all" | Role)[]).map((k) => <SelectItem key={k} value={k} className={SELECT_ITEM}>{ROLE_FILTER_LABEL[k]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            {/* <Button type="button" variant="outline" onClick={() => exportUsersCsv(filtered)} disabled={loading || filtered.length === 0} className="h-11 gap-2 px-4 text-sm font-semibold"><Download className="size-4" aria-hidden />Ekspor</Button> */}
            <Button type="button" onClick={() => openForm(null)} className="h-11 gap-2 px-4 text-sm font-bold rounded-lg"><Plus className="size-4" aria-hidden />Tambah Akun</Button>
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

        <section className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
          <UserTable users={filtered} loading={loading} activeId={active ? getId(active) : ""} deletingId={deletingId} onSelect={setSelectedId} onEdit={openForm} onDelete={setDeleteTarget} />
          <UserDetailPanel user={active} loading={loading} deletingId={deletingId} onEdit={openForm} onDelete={setDeleteTarget} />
        </section>

        <UserFormDialog open={formOpen} editingUser={editing} onOpenChange={setFormOpen} onSubmit={(f) => save(editing, f)} />
        <ConfirmDeleteDialog open={!!deleteTarget} title="Hapus Akun" name={deleteTarget?.name} busy={deletingId !== null} onCancel={() => setDeleteTarget(null)} onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget); setDeleteTarget(null); } }} />
      </div>
    </div>
  );
}