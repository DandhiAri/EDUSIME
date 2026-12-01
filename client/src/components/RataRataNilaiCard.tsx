import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { rataRataNilai, ringkasanNilai } from "@/data/sample";

type TingkatFilter = "all" | "X" | "XI" | "XII";

const MIN_SCORE = 70;
const MAX_SCORE = 90;
const TICKS = [90, 85, 80, 75, 70];

const SERIES_META = [
  { key: "kelasX" as const, label: "Kelas X", barColor: "#3B669B" },
  { key: "kelasXI" as const, label: "Kelas XI", barColor: "#4DA3FF" },
  { key: "kelasXII" as const, label: "Kelas XII", barColor: "#93C5FD" },
];

export function RataRataNilaiCard() {
  const [filter, setFilter] = useState<TingkatFilter>("all");

  const activeSeries = useMemo(() => {
    if (filter === "all") return SERIES_META;
    const map: Record<Exclude<TingkatFilter, "all">, typeof SERIES_META[number]["key"]> = {
      X: "kelasX",
      XI: "kelasXI",
      XII: "kelasXII",
    };
    return SERIES_META.filter((s) => s.key === map[filter]);
  }, [filter]);

  const toHeightPercent = (score: number) => {
    const clamped = Math.max(MIN_SCORE, Math.min(MAX_SCORE, score));
    return ((clamped - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * 100;
  };

  const kkmBottomPercent = toHeightPercent(ringkasanNilai.kkm);

  return (
    <div className="flex flex-col justify-between rounded-xl border bg-card p-5">
      <div>
        <h2 className="text-base font-bold">Rata-rata Nilai Siswa</h2>
        <p className="text-xs text-muted-foreground">
          Per tahun ajaran dan tingkat kelas · garis putus-putus = KKM
        </p>

        {/* Tombol filter tingkat */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "Semua kelas" },
              { id: "X", label: "Kelas X" },
              { id: "XI", label: "Kelas XI" },
              { id: "XII", label: "Kelas XII" },
            ] as const
          ).map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={cn(
                  "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-background/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Area grafik */}
        <div className="mt-5">
          <div className="relative h-56 pl-8 pr-10 pt-5">
            {/* Garis grid horizontal & label sumbu Y */}
            {TICKS.map((tick) => {
              const bottomPct = toHeightPercent(tick);
              return (
                <div
                  key={tick}
                  style={{ bottom: `${bottomPct}%` }}
                  className="pointer-events-none absolute inset-x-0 flex items-center"
                >
                  <span className="w-7 text-right pr-2 text-[11px] tabular-nums text-muted-foreground">
                    {tick}
                  </span>
                  <div className="h-px flex-1 bg-border/60" />
                </div>
              );
            })}

            {/* Garis putus-putus KKM */}
            <div
              style={{ bottom: `${kkmBottomPercent}%` }}
              className="pointer-events-none absolute left-8 right-0 z-10 flex items-center"
            >
              <div className="flex-1 border-t border-dashed border-rose-400/80" />
              <span className="ml-1.5 whitespace-nowrap text-[11px] font-bold text-rose-400">
                KKM {ringkasanNilai.kkm}
              </span>
            </div>

            {/* Kelompok batang per tahun ajaran */}
            <div className="relative z-20 grid h-full grid-cols-4 gap-3 pl-1">
              {rataRataNilai.map((row) => (
                <div key={row.ta} className="flex h-full flex-col justify-end">
                  <div className="flex h-full items-end justify-center gap-1.5">
                    {activeSeries.map((s) => {
                      const val = row[s.key];
                      const hPct = toHeightPercent(val);
                      return (
                        <div
                          key={s.key}
                          className="flex h-full w-6 sm:w-7 flex-col items-center justify-end"
                        >
                          <span className="mb-1 text-[11px] font-bold tabular-nums text-foreground">
                            {val.toFixed(1).replace(".", ",")}
                          </span>
                          <div
                            style={{
                              height: `${hPct}%`,
                              backgroundColor: s.barColor,
                            }}
                            className="w-full rounded-t-md transition-all duration-300"
                            title={`${s.label} (${row.ta}): ${val.toFixed(1).replace(".", ",")}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Label tahun ajaran di sumbu X */}
          <div className="mt-2 grid grid-cols-4 gap-3 pl-8 pr-10 text-center text-xs text-muted-foreground">
            {rataRataNilai.map((row) => (
              <span key={row.ta} className="tabular-nums">
                {row.ta}
              </span>
            ))}
          </div>

          {/* Legenda */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
            {SERIES_META.map((s) => (
              <span key={s.key} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block size-2.5 rounded-full"
                  style={{ backgroundColor: s.barColor }}
                />
                {s.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Ringkasan & alert bawah KKM */}
      <div className="mt-4 space-y-2.5 border-t pt-3.5">
        <div className="flex items-center gap-1.5 text-sm font-bold">
          <span>
            Rata-rata {ringkasanNilai.rataRataSaatIni}, {ringkasanNilai.selisih}
          </span>
          <ArrowUpRight className="size-4 text-emerald-400" aria-hidden />
        </div>
        <p className="text-xs text-muted-foreground">
          Seluruh siswa per tingkat · {ringkasanNilai.catatanTerkait}
        </p>
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-300">
          {ringkasanNilai.alertBawahKkm}
        </div>
      </div>
    </div>
  );
}