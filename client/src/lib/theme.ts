import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "theme";
const mq = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

const read = (): Theme | null => {
  try { const v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : null; } catch { return null; }
};
let choice = read(); // null = ikuti pengaturan browser/sistem

const resolved = (): Theme => choice ?? (mq.matches ? "dark" : "light");
function apply() {
  const t = resolved();
  document.documentElement.classList.toggle("dark", t === "dark");
  document.documentElement.style.colorScheme = t;
}
function emit() { apply(); listeners.forEach((l) => l()); }

mq.addEventListener("change", emit); // browser berganti terang/gelap -> ikut berganti
apply();

const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb); };

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, resolved);
  return {
    theme,
    isSystem: choice === null,
    toggle() {
      choice = theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(KEY, choice); } catch { /* penyimpanan tidak tersedia */ }
      emit();
    },
    useSystem() {
      choice = null;
      try { localStorage.removeItem(KEY); } catch { /* penyimpanan tidak tersedia */ }
      emit();
    },
  };
}