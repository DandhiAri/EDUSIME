import { useState } from "react";
import { LogOut, Moon, Search, Sun, Menu } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { catatan, kpis, presensi, progres, pengumuman } from "@/data/sample";
import { RataRataNilaiCard } from "@/components/RataRataNilaiCard";
import { Sidebar } from "@/components/Sidebar";

const pill: Record<string, string> = {
  Alpa: "bg-destructive/15 text-destructive-text",
  Sakit: "bg-warning/20 text-foreground",
  Izin: "bg-warning/20 text-foreground",
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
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
    <div className="flex min-h-screen overflow-x-clip">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        activeMenu="Dashboard"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b bg-card px-4 py-3 sm:gap-4 sm:py-3.5 md:px-7">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu"
            className="size-10 shrink-0 md:hidden"
          >
            <Menu className="size-5" />
          </Button>

          <div className="min-w-0">
            <h1 className="text-xl font-extrabold sm:text-[22px]">Dashboard</h1>
            <p className="text-xs text-muted-foreground sm:text-[13px]">
              Sabtu, 28 November 2026
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="hidden rounded-lg bg-warning px-3 py-2 text-[13px] font-bold text-[#1E293B] lg:block">
              TA 2026/2027 · Ganjil
            </span>
            <Button
              type="button"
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
              type="button"
              variant="outline"
              size="icon"
              onClick={logout}
              aria-label="Keluar"
            >
              <LogOut className="size-5" />
            </Button>
          </div>

          <label className="flex h-10 w-full items-center gap-2 rounded-lg border bg-background px-3 sm:order-none sm:h-11 sm:w-auto sm:min-w-[200px] sm:max-w-[360px] sm:flex-1">
            <Search className="size-4 shrink-0 text-muted-foreground sm:size-[18px]" aria-hidden />
            <input
              type="search"
              aria-label="Pencarian global"
              placeholder="Cari siswa, guru, NIS, NIP, kelas…"
              className="w-full min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
        </header>

        <main className="flex flex-col gap-4 p-3.5 sm:gap-5 sm:p-4 md:p-7">
          {/* 1. KPI Cards */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {kpis.map((k) => (
              <div
                key={k.label}
                className="flex flex-col justify-between gap-1 rounded-xl border bg-card p-4 sm:p-5"
              >
                <p className="text-xs font-medium text-muted-foreground sm:text-[13px]">
                  {k.label}
                </p>
                <p className="text-2xl font-extrabold tabular-nums tracking-tight sm:text-3xl">
                  {k.value}
                </p>
                <p className="text-xs text-muted-foreground">{k.note}</p>
              </div>
            ))}
          </section>

          {/* 2. Rata-rata Nilai Siswa & Pengumuman Terbaru */}
          <section className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
            <RataRataNilaiCard />

            <div className="rounded-xl border bg-card p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold sm:text-base">
                  Pengumuman Terbaru
                </h2>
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
                      "rounded-xl border p-3 transition-colors sm:p-3.5",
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

          {/* 3. Catatan Presensi (Kiri) & Presensi Hari Ini (Kanan) */}
          <section className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
            <div className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold sm:text-base">
                    Catatan Presensi Siswa
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Log terbaru hari ini
                  </p>
                </div>
              </div>

              {/* Tampilan kartu khusus HP */}
              <div className="flex flex-col gap-2.5 sm:hidden">
                {catatan.map((c) => (
                  <div
                    key={c.nis}
                    className="rounded-xl border bg-background/40 p-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">{c.nama}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {c.kelas} · NIS {c.nis}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          pill[c.status],
                        )}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="mt-2 text-muted-foreground">{c.note}</p>
                  </div>
                ))}
              </div>

              {/* Tampilan tabel untuk tablet & desktop */}
              <div className="hidden overflow-x-auto sm:block">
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

            <div className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
              <h2 className="text-sm font-bold sm:text-base">
                Presensi Hari Ini
              </h2>
              <p className="text-xs text-muted-foreground">
                Total {total.toLocaleString("id-ID")} peserta tercatat
              </p>
              <div
                className="my-3.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted sm:my-4"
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
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {presensi.map((p) => {
                  const pct =
                    total > 0
                      ? ((p.n / total) * 100).toFixed(1).replace(".", ",")
                      : "0,0";
                  return (
                    <div
                      key={p.key}
                      className="rounded-xl border bg-background/50 p-3 sm:p-3.5"
                    >
                      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span
                          className="inline-block size-2 rounded-full"
                          style={{ background: p.color }}
                        />
                        {p.key}
                      </p>
                      <p className="mt-1 text-lg font-extrabold tabular-nums sm:text-xl">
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

          {/* 4. Progres Input Nilai & Nilai Rapor per Kelas */}
          <section className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
            <h2 className="text-sm font-bold sm:text-base">
              Progres Input Nilai &amp; Nilai Rapor per Kelas
            </h2>
            <p className="mb-3 text-xs text-muted-foreground sm:text-[13px]">
              Semester Ganjil 2026/2027
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                    <th className="p-2 sm:p-2.5">Kelas</th>
                    <th className="p-2 sm:p-2.5">Wali Kelas</th>
                    <th className="p-2 text-right sm:p-2.5">Siswa</th>
                    <th className="p-2 sm:p-2.5">Input Nilai</th>
                    <th className="p-2 sm:p-2.5">Nilai Rapor</th>
                    <th className="p-2 sm:p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {progres.map((r) => {
                    const status = getProgresStatus(r.nilai, r.rapor);
                    return (
                      <tr key={r.kelas} className="border-b last:border-0">
                        <td className="p-2 font-bold whitespace-nowrap sm:p-2.5">
                          {r.kelas}
                        </td>
                        <td className="p-2 whitespace-nowrap sm:p-2.5">
                          {r.wali}
                        </td>
                        <td className="p-2 text-right tabular-nums sm:p-2.5">
                          {r.siswa}
                        </td>
                        {[r.nilai, r.rapor].map((v, i) => (
                          <td
                            key={i}
                            className="min-w-[115px] p-2 sm:min-w-[140px] sm:p-2.5"
                          >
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
                              <span className="w-8 text-right text-[11px] font-semibold tabular-nums text-muted-foreground sm:w-9 sm:text-xs">
                                {v}%
                              </span>
                            </div>
                          </td>
                        ))}
                        <td className="p-2 whitespace-nowrap sm:p-2.5">
                          <span
                            className={cn(
                              "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:text-xs",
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