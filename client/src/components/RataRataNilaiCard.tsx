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
    const map: Record<
      Exclude<TingkatFilter, "all">,
      (typeof SERIES_META)[number]["key"]
    > = {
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
    <div className="flex min-w-0 flex-col justify-between rounded-xl border bg-card p-4 sm:p-5">
      <div className="min-w-0">
        <h2 className="text-sm font-bold sm:text-base">Rata-rata Nilai Siswa</h2>
        <p className="text-xs text-muted-foreground">
          Per tahun ajaran dan tingkat kelas · garis putus-putus = KKM
        </p>

        {/* Tombol filter tingkat */}
        <div className="mt-3.5 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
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
                  "cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:px-3.5 sm:text-xs",
                  active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-background/40 text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Area grafik (scroll horizontal aman hanya jika layar ekstra sempit) */}
        <div className="mt-4 overflow-x-auto pb-1 sm:mt-5">
          <div className="min-w-[340px]">
            <div className="relative h-52 pl-7 pr-12 pt-5 sm:h-56 sm:pl-8 sm:pr-14">
              {/* Garis grid horizontal & label sumbu Y */}
              {TICKS.map((tick) => {
                const bottomPct = toHeightPercent(tick);
                return (
                  <div
                    key={tick}
                    style={{ bottom: `${bottomPct}%` }}
                    className="pointer-events-none absolute inset-x-0 flex items-center"
                  >
                    <span className="w-6 pr-1.5 text-right text-[10px] tabular-nums text-muted-foreground sm:w-7 sm:pr-2 sm:text-[11px]">
                      {tick}
                    </span>
                    <div className="h-px flex-1 bg-border/60" />
                  </div>
                );
              })}

              {/* Garis putus-putus KKM */}
              <div
                style={{ bottom: `${kkmBottomPercent}%` }}
                className="pointer-events-none absolute left-7 right-0 z-10 flex items-center sm:left-8"
              >
                <div className="flex-1 border-t border-dashed border-rose-400/80" />
                <span className="ml-1 shrink-0 whitespace-nowrap text-[10px] font-bold text-rose-400 sm:ml-1.5 sm:text-[11px]">
                  KKM {ringkasanNilai.kkm}
                </span>
              </div>

              {/* Kelompok batang per tahun ajaran */}
              <div className="relative z-20 grid h-full grid-cols-4 gap-1.5 pl-1 sm:gap-3">
                {rataRataNilai.map((row) => (
                  <div key={row.ta} className="flex h-full flex-col justify-end">
                    <div className="flex h-full items-end justify-center gap-0.5 sm:gap-1.5">
                      {activeSeries.map((s) => {
                        const val = row[s.key];
                        const hPct = toHeightPercent(val);
                        return (
                          <div
                            key={s.key}
                            className="flex h-full w-4 flex-col items-center justify-end sm:w-7"
                          >
                            <span className="mb-1 whitespace-nowrap text-[9px] font-bold tabular-nums tracking-tighter text-foreground sm:text-[11px] sm:tracking-normal">
                              {val.toFixed(1).replace(".", ",")}
                            </span>
                            <div
                              style={{
                                height: `${hPct}%`,
                                backgroundColor: s.barColor,
                              }}
                              className="w-full rounded-t-sm transition-all duration-300 sm:rounded-t-md"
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
            <div className="mt-2 grid grid-cols-4 gap-1.5 pl-7 pr-12 text-center text-[11px] text-muted-foreground sm:gap-3 sm:pl-8 sm:pr-14 sm:text-xs">
              {rataRataNilai.map((row) => (
                <span key={row.ta} className="tabular-nums">
                  {row.ta}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Legenda */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground sm:gap-5">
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

      {/* Ringkasan & alert bawah KKM */}
      <div className="mt-4 space-y-2 border-t pt-3.5 sm:space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold sm:text-sm">
          <span>
            Rata-rata {ringkasanNilai.rataRataSaatIni}, {ringkasanNilai.selisih}
          </span>
          <ArrowUpRight className="size-4 shrink-0 text-emerald-400" aria-hidden />
        </div>
        <p className="text-xs text-muted-foreground">
          Seluruh siswa per tingkat · {ringkasanNilai.catatanTerkait}
        </p>
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 sm:px-3.5 sm:py-2.5">
          {ringkasanNilai.alertBawahKkm}
        </div>
      </div>
    </div>
  );
}