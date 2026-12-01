import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  CalendarCheck,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  PanelLeftClose,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useLocation } from "react-router";

export interface NavItem {
  label: string;
  icon: LucideIcon;
  href?: string;
  items?: { label: string; href?: string }[];
}

const DEFAULT_NAV: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  {
    label: "Akademik",
    icon: BookOpen,
    items: [
      { label: "Tahun Ajaran" },
      { label: "Mata Pelajaran" },
      { label: "Jadwal Pelajaran" },
      { label: "Nilai Rapor" },
      { label: "Nilai (Tugas, Ulangan, UTS, UAS)" },
    ],
  },
  {
    label: "Keanggotaan",
    icon: Users,
    items: [{label: "User", href: "/users" },{ label: "Siswa" }, { label: "Guru" }, { label: "Kelas" }],
  },
  {
    label: "Presensi",
    icon: CalendarCheck,
    items: [{ label: "Presensi Siswa" }, { label: "Catatan Presensi" }],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  activeMenu?: string;
  navItems?: NavItem[];
}

function SidebarContent({
  collapsed,
  isMobile = false,
  onToggle,
  onMobileClose,
  activeMenu,
  navItems,
}: {
  collapsed: boolean;
  isMobile?: boolean;
  onToggle: () => void;
  onMobileClose?: () => void;
  activeMenu: string;
  navItems: NavItem[];
}) {
  const [open, setOpen] = useState<string | null>("Akademik");
  const effectiveCollapsed = isMobile ? false : collapsed;

  return (
    <>
      <div
        className={cn(
          "mb-4 flex items-center gap-2.5",
          effectiveCollapsed && "flex-col",
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <GraduationCap className="size-6" aria-hidden />
        </span>
        {!effectiveCollapsed && (
          <span className="text-[17px] font-extrabold">SIM Sekolah</span>
        )}
        {isMobile ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onMobileClose}
            aria-label="Tutup sidebar"
            className="ml-auto size-9"
          >
            <X className="size-4" />
          </Button>
        ) : (
          <Button
            type="button"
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
        )}
      </div>

      {navItems.map(({ label, icon: Icon, href, items }) => {
        const isActive = activeMenu === label;
        const isOpen = open === label;

        return (
          <div key={label}>
            <button
              type="button"
              onClick={() => {
                if (items) {
                  setOpen(isOpen ? null : label);
                } else if (isMobile) {
                  onMobileClose?.();
                }
              }}
              title={label}
              aria-expanded={items ? isOpen : undefined}
              className={cn(
                "flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold hover:bg-muted",
                effectiveCollapsed && "justify-center px-0",
                isActive &&
                  "bg-accent text-accent-foreground shadow-[inset_3px_0_0_var(--primary)]",
              )}
            >
              <Icon className="size-[18px] shrink-0" aria-hidden />
              {!effectiveCollapsed && (
                <>
                  {href && !items ? (
                    <a
                      href={href}
                      onClick={() => isMobile && onMobileClose?.()}
                      className="flex-1 text-left"
                    >
                      {label}
                    </a>
                  ) : (
                    <span className="flex-1 text-left">{label}</span>
                  )}
                  {items && (
                    <ChevronDown
                      className={cn(
                        "ml-auto size-4 transition-transform",
                        isOpen && "rotate-180",
                      )}
                    />
                  )}
                </>
              )}
            </button>

            {items && isOpen && !effectiveCollapsed && (
              <div className="my-1 ml-5 flex flex-col border-l pl-3">
                {items.map((sub) => (
                  <a
                    key={sub.label}
                    href={sub.href ?? "#"}
                    onClick={() => isMobile && onMobileClose?.()}
                    className="rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {sub.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export function Sidebar({
  collapsed,
  onToggle,
  mobileOpen = false,
  onMobileClose,
  activeMenu = "Dashboard",
  navItems = DEFAULT_NAV,
}: SidebarProps) {
  const { pathname } = useLocation();
  const resolvedActiveMenu =
    activeMenu ??
    navItems.find((item) => {
      if (item.href && pathname.startsWith(item.href)) return true;
      if (item.items) {
        return item.items.some((sub) => sub.href && pathname.startsWith(sub.href));
      }
      return false;
    })?.label ??
    "Dashboard";
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onMobileClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      {/* Desktop / Tablet landscape (>= md) */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col gap-1 overflow-y-auto border-r bg-card p-3 md:flex"
      >
        <SidebarContent
          collapsed={collapsed}
          onToggle={onToggle}
          activeMenu={resolvedActiveMenu}
          navItems={navItems}
        />
      </motion.aside>

      {/* Mobile & Tablet (< md) Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onMobileClose}
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-10 flex w-[272px] max-w-[85vw] flex-col gap-1 overflow-y-auto border-r bg-card p-3 shadow-2xl"
            >
              <SidebarContent
                collapsed={false}
                isMobile
                onToggle={onToggle}
                onMobileClose={onMobileClose}
                activeMenu={resolvedActiveMenu}
                navItems={navItems}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}