import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  CalendarCheck,
  ChevronDown,
  ChevronsUpDown,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  Settings,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface NavItem {
  label: string;
  icon: LucideIcon;
  href?: string;
  items?: { label: string; href?: string }[];
}

export interface SidebarUser {
  name?: string | null;
  role?: string | null;
  email?: string | null;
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
    items: [
      { label: "User", href: "/users" },
      { label: "Siswa", href: "/siswa" },
      { label: "Guru", href: "/guru" },
      { label: "Kelas", href: "/kelas" },
    ],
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
  user?: SidebarUser | null;
  onLogout?: () => void;
  settingsHref?: string;
}

function findGroupByPathname(
  navItems: NavItem[],
  pathname: string,
): string | null {
  for (const item of navItems) {
    if (item.items?.some((sub) => sub.href && pathname.startsWith(sub.href))) {
      return item.label;
    }
  }
  return null;
}

function getInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function SidebarFooterAccount({
  collapsed,
  isMobile,
  onMobileClose,
  user,
  onLogout,
  settingsHref = "/settings",
}: {
  collapsed: boolean;
  isMobile: boolean;
  onMobileClose?: () => void;
  user?: SidebarUser | null;
  onLogout?: () => void;
  settingsHref: string;
}) {
  const navigate = useNavigate();

  const handleSettings = () => {
    if (isMobile) onMobileClose?.();
    navigate(settingsHref);
  };

  const handleLogout = () => {
    if (isMobile) onMobileClose?.();
    onLogout?.();
  };

  return (
    <div className="mt-auto border-t pt-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              aria-label="Menu akun"
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-muted",
                collapsed && "justify-center px-0",
              )}
            />
          }
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground text-xs font-extrabold text-background">
            {getInitials(user?.name)}
          </span>

          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold leading-tight">
                  {user?.name || "Pengguna"}
                </p>
                {user?.role && (
                  <span className="mt-1 inline-block rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-background">
                    {user.role}
                  </span>
                )}
              </div>
              <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
            </>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side={collapsed ? "right" : "top"}
          align={collapsed ? "end" : "start"}
          sideOffset={8}
          className="w-56"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-bold">
                {user?.name || "Pengguna"}
              </p>
              {user?.role && (
                <p className="text-xs uppercase text-muted-foreground">
                  {user.role}
                </p>
              )}
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleSettings}
            className="cursor-pointer gap-2"
          >
            <Settings className="size-4" />
            <span>Settings</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={handleLogout}
            className="cursor-pointer gap-2"
          >
            <LogOut className="size-4" />
            <span>Logout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function SidebarContent({
  collapsed,
  isMobile = false,
  onToggle,
  onMobileClose,
  activeMenu,
  navItems,
  user,
  onLogout,
  settingsHref,
}: {
  collapsed: boolean;
  isMobile?: boolean;
  onToggle: () => void;
  onMobileClose?: () => void;
  activeMenu: string;
  navItems: NavItem[];
  user?: SidebarUser | null;
  onLogout?: () => void;
  settingsHref: string;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [openGroups, setOpenGroups] = useState<string[]>(() => {
    const matched = findGroupByPathname(navItems, pathname);
    return matched ? [matched] : [];
  });
  const effectiveCollapsed = isMobile ? false : collapsed;

  useEffect(() => {
    const matched = findGroupByPathname(navItems, pathname);
    if (matched) {
      setOpenGroups((prev) =>
        prev.includes(matched) ? prev : [...prev, matched],
      );
    }
  }, [pathname, navItems]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) =>
      prev.includes(label) ? prev.filter((g) => g !== label) : [...prev, label],
    );
  };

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

      <div className="flex flex-1 flex-col gap-1">
        {navItems.map(({ label, icon: Icon, href, items }) => {
          const isActive = activeMenu === label;
          const isOpen = openGroups.includes(label);

          return (
            <div key={label}>
              <button
                type="button"
                onClick={() => {
                  if (items) {
                    toggleGroup(label);
                  } else if (isMobile) {
                    if (href) navigate(href);
                    if (isMobile) onMobileClose?.();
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
                      <Link
                        to={href}
                        onClick={() => isMobile && onMobileClose?.()}
                        className="flex-1 text-left"
                      >
                        {label}
                      </Link>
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
                  {items.map((sub) => {
                    const subActive = sub.href && pathname.startsWith(sub.href);
                    const cls = cn(
                      "rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                      subActive &&
                        "bg-accent/70 font-semibold text-accent-foreground shadow-[inset_3px_0_0_var(--primary)]",
                    );
                    if (!sub.href) {
                      return (
                        <span
                          key={sub.label}
                          className={cn(cls, "cursor-default opacity-70")}
                        >
                          {sub.label}
                        </span>
                      );
                    }
                    return (
                      <Link
                        key={sub.label}
                        to={sub.href}
                        onClick={() => isMobile && onMobileClose?.()}
                        className={cls}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SidebarFooterAccount
        collapsed={effectiveCollapsed}
        isMobile={isMobile}
        onMobileClose={onMobileClose}
        user={user}
        onLogout={onLogout}
        settingsHref={settingsHref}
      />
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
  user,
  onLogout,
  settingsHref = "/settings",
}: SidebarProps) {
  const { pathname } = useLocation();
  const resolvedActiveMenu =
    activeMenu ??
    navItems.find((item) => {
      if (item.href && pathname.startsWith(item.href)) return true;
      if (item.items) {
        return item.items.some(
          (sub) => sub.href && pathname.startsWith(sub.href),
        );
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
          user={user}
          onLogout={onLogout}
          settingsHref={settingsHref}
        />
      </motion.aside>

      {/* Mobile & Tablet (< md) Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
          >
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
                user={user}
                onLogout={onLogout}
                settingsHref={settingsHref}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
