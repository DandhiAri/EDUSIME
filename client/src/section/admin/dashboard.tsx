import { useState } from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  CalendarCheck,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  PanelLeftClose,
  Search,
  Sun,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  catatan,
  kpis,
  presensi,
  progres,
  pengumuman,
} from "@/data/sample";
import { RataRataNilaiCard } from "#components/RataRataNilaiCard";

const nav: { label: string; icon: LucideIcon; items?: string[] }[] = [
  { label: "Dashboard", icon: LayoutDashboard },
  {
    label: "Akademik",
    icon: BookOpen,
    items: [
      "Tahun Ajaran",
      "Mata Pelajaran",
      "Jadwal Pelajaran",
      "Nilai Rapor",
      "Nilai (Tugas, Ulangan, UTS, UAS)",
    ],
  },
  { label: "Keanggotaan", icon: Users, items: ["Siswa", "Guru", "Kelas"] },
  {
    label: "Presensi",
    icon: CalendarCheck,
    items: ["Presensi Siswa", "Catatan Presensi"],
  },
];
const pill: Record<string, string> = {
  Alpa: "bg-destructive/15 text-destructive-text",
  Sakit: "bg-warning/20 text-foreground",
  Izin: "bg-warning/20 text-foreground",
};

function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const [open, setOpen] = useState<string | null>("Akademik");
  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 256 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="sticky top-0 hidden h-screen shrink-0 flex-col gap-1 overflow-y-auto border-r bg-card p-3 md:flex"
    >
      <div
        className={cn(
          "mb-4 flex items-center gap-2.5",
          collapsed && "flex-col",
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <GraduationCap className="size-6" aria-hidden />
        </span>
        {!collapsed && (
          <span className="text-[17px] font-extrabold">SIM Sekolah</span>
        )}
        <Button
          variant="outline"
          size="icon"
          onClick={onToggle}
          aria-label={collapsed ? "Buka sidebar" : "Ciutkan sidebar"}
          className={cn("size-9", !collapsed && "ml-auto")}
        >
          <PanelLeftClose
            className={cn(
              "size-4 transition-transform",
              collapsed && "rotate-180",
            )}
          />
        </Button>
      </div>
      {nav.map(({ label, icon: Icon, items }) => (
        <div key={label}>
          <button
            onClick={() => items && setOpen(open === label ? null : label)}
            title={label}
            aria-expanded={items ? open === label : undefined}
            className={cn(
              "flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold hover:bg-muted",
              collapsed && "justify-center px-0",
              !items &&
                "bg-accent text-accent-foreground shadow-[inset_3px_0_0_var(--primary)]",
            )}
          >
            <Icon className="size-[18px] shrink-0" aria-hidden />
            {!collapsed && (
              <>
                {label}
                {items && (
                  <ChevronDown
                    className={cn(
                      "ml-auto size-4 transition-transform",
                      open === label && "rotate-180",
                    )}
                  />
                )}
              </>
            )}
          </button>
          {items && open === label && !collapsed && (
            <div className="my-1 ml-5 flex flex-col border-l pl-3">
              {items.map((i) => (
                <a
                  key={i}
                  href="#"
                  className="rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground hover:bg-muted"
                >
                  {i}
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </motion.aside>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const total = presensi.reduce((a, b) => a + b.n, 0);
  function getProgresStatus(nilai: number, rapor: number) {
    const avg = (nilai + rapor) / 2;
    if (avg >= 85) {
      return {
        label: "Hampir selesai",
        className: "bg-emerald-500/15 text-emerald-400",
      };
    }
    if (avg >= 60) {
      return {
        label: "Berjalan",
        className: "bg-amber-500/15 text-amber-300",
      };
    }
    return {
      label: "Perlu perhatian",
      className: "bg-rose-500/15 text-rose-400",
    };
  }
  return (
    <div className="flex min-h-screen">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-4 border-b bg-card px-4 py-3.5 md:px-7">
          <div>
            <h1 className="text-[22px] font-extrabold">Dashboard</h1>
            <p className="text-[13px] text-muted-foreground">
              Sabtu, 28 November 2026
            </p>
          </div>
          <label className="flex h-11 min-w-[200px] max-w-[420px] flex-1 items-center gap-2 rounded-lg border bg-background px-3">
            <Search className="size-[18px] text-muted-foreground" aria-hidden />
            <input
              type="search"
              aria-label="Pencarian global"
              placeholder="Cari siswa, guru, NIS, NIP, kelas…"
              className="flex-1 bg-transparent text-sm outline-none"
            />
          </label>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden rounded-lg bg-warning px-3 py-2 text-[13px] font-bold text-[#1E293B] sm:block">
              TA 2026/2027 · Ganjil
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={toggle}
              aria-label={theme === "dark" ? "Mode terang" : "Mode gelap"}
            >
              {theme === "dark" ? (
                <Sun className="size-5" />
              ) : (
                <Moon className="size-5" />
              )}
            </Button>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold">{user?.name}</p>
              <span className="rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-background">
                {user?.role}
              </span>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={logout}
              aria-label="Keluar"
            >
              <LogOut className="size-5" />
            </Button>
          </div>
        </header>
        <main className="flex flex-col gap-5 p-4 md:p-7">
          {/* 1. KPI Cards */}
          <section className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(210px,1fr))]">
            {kpis.map((k) => (
              <div
                key={k.label}
                className="flex flex-col justify-between gap-1 rounded-xl border bg-card p-5"
              >
                <p className="text-[13px] font-medium text-muted-foreground">
                  {k.label}
                </p>
                <p className="text-3xl font-extrabold tabular-nums tracking-tight">
                  {k.value}
                </p>
                <p className="text-xs text-muted-foreground">{k.note}</p>
              </div>
            ))}
          </section>
          <section className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
            <RataRataNilaiCard />
            {/* Kartu Pengumuman Terbaru di sebelah kanan */}
            <div className="rounded-xl border bg-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold">Pengumuman Terbaru</h2>
                <a
                  href="#"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Semua
                </a>
              </div>

              <div className="flex flex-col gap-2.5">
                {pengumuman.map((item) => (
                  <article
                    key={item.id}
                    className={cn(
                      "rounded-xl border p-3.5 transition-colors",
                      item.highlight
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "bg-background/40",
                    )}
                  >
                    <h3 className="text-sm font-bold">{item.judul}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.isi}
                    </p>
                    <p className="mt-2 text-[11px] text-muted-foreground/80">
                      {item.meta}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 2. Catatan Presensi (Kiri) & Presensi Hari Ini (Kanan) */}
          <section className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
            <div className="rounded-xl border bg-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="font-bold">Catatan Presensi Siswa</h2>
                  <p className="text-xs text-muted-foreground">
                    Log terbaru hari ini
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="py-2 pr-3">Siswa</th>
                      <th className="px-2 py-2">NIS</th>
                      <th className="px-2 py-2">Kelas</th>
                      <th className="px-2 py-2">Status</th>
                      <th className="py-2 pl-2">Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catatan.map((c) => (
                      <tr key={c.nis} className="border-b last:border-0">
                        <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">
                          {c.nama}
                        </td>
                        <td className="px-2 py-2.5 tabular-nums text-muted-foreground whitespace-nowrap">
                          {c.nis}
                        </td>
                        <td className="px-2 py-2.5 whitespace-nowrap">
                          {c.kelas}
                        </td>
                        <td className="px-2 py-2.5 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-block rounded-full px-2.5 py-0.5 text-xs font-bold",
                              pill[c.status],
                            )}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-muted-foreground">
                          {c.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border bg-card p-5">
              <h2 className="font-bold">Presensi Hari Ini</h2>
              <p className="text-xs text-muted-foreground">
                Total {total.toLocaleString("id-ID")} peserta tercatat
              </p>
              <div
                className="my-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label="Komposisi presensi hari ini"
              >
                {presensi.map((p) => (
                  <i
                    key={p.key}
                    style={{
                      width: `${total > 0 ? (p.n / total) * 100 : 0}%`,
                      background: p.color,
                    }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {presensi.map((p) => {
                  const pct =
                    total > 0
                      ? ((p.n / total) * 100).toFixed(1).replace(".", ",")
                      : "0,0";
                  return (
                    <div
                      key={p.key}
                      className="rounded-xl border bg-background/50 p-3.5"
                    >
                      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span
                          className="inline-block size-2 rounded-full"
                          style={{ background: p.color }}
                        />
                        {p.key}
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums">
                        {p.n.toLocaleString("id-ID")}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Progres Input Nilai & Nilai Rapor per Kelas */}
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-bold">
              Progres Input Nilai &amp; Nilai Rapor per Kelas
            </h2>
            <p className="mb-3 text-[13px] text-muted-foreground">
              Semester Ganjil 2026/2027
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                    <th className="p-2.5">Kelas</th>
                    <th className="p-2.5">Wali Kelas</th>
                    <th className="p-2.5 text-right">Siswa</th>
                    <th className="p-2.5">Input Nilai</th>
                    <th className="p-2.5">Nilai Rapor</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {progres.map((r) => {
                    const status = getProgresStatus(r.nilai, r.rapor);
                    return (
                      <tr key={r.kelas} className="border-b last:border-0">
                        <td className="p-2.5 font-bold whitespace-nowrap">
                          {r.kelas}
                        </td>
                        <td className="p-2.5 whitespace-nowrap">{r.wali}</td>
                        <td className="p-2.5 text-right tabular-nums">
                          {r.siswa}
                        </td>
                        {[r.nilai, r.rapor].map((v, i) => (
                          <td key={i} className="min-w-[140px] p-2.5">
                            <div className="flex items-center gap-2">
                              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                <div
                                  className={cn(
                                    "h-full rounded-full",
                                    v < 50 ? "bg-destructive" : "bg-primary",
                                  )}
                                  style={{ width: `${v}%` }}
                                />
                              </div>
                              <span className="w-9 text-right text-xs font-semibold tabular-nums text-muted-foreground">
                                {v}%
                              </span>
                            </div>
                          </td>
                        ))}
                        <td className="p-2.5 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
                              status.className,
                            )}
                          >
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
