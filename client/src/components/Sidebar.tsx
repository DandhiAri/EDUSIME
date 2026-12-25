import { useEffect, useMemo, useState } from "react";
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
import type { Role } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface NavSubItem {
  label: string;
  href?: string;
  roles?: Role[];
}

export interface NavItem {
  label: string;
  icon: LucideIcon;
  href?: string;
  roles?: Role[];
  items?: NavSubItem[];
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
<<<<<<< HEAD
      { label: "Tahun Ajaran", href: "/tahun_ajaran" },
      { label: "Mata Pelajaran", href: "/pelajaran" },
      { label: "Jadwal Pelajaran", href: "/jadwal" },
      { label: "Nilai Rapor", href: "/nilai_rapor" },
      { label: "Nilai (Tugas, Ulangan, UTS, UAS)", href: "/nilai" },
=======
      { label: "Tahun Ajaran", roles: ["admin"] },
      { label: "Mata Pelajaran", roles: ["admin"] },
      { label: "Jadwal Pelajaran" },
      { label: "Nilai Rapor" },
      { label: "Rekap Nilai", roles: ["admin", "guru"] },
>>>>>>> origin/development-test
    ],
  },
  {
    label: "Keanggotaan",
    icon: Users,
    items: [
      { label: "User", href: "/users", roles: ["admin"] },
      { label: "Siswa", href: "/siswa", roles: ["admin","guru"] },
      { label: "Guru", href: "/guru", roles: ["admin"] },
      { label: "Kelas", href: "/kelas", roles: ["admin"] },
    ],
  },
  {
    label: "Presensi",
    icon: CalendarCheck,
<<<<<<< HEAD
    items: [{ label: "Presensi Siswa", href: "/presensi_siswa" }, { label: "Catatan Presensi", href: "/catatan_presensi" }],
=======
    items: [
      { label: "Presensi Siswa" },
      { label: "Catatan Presensi", roles: ["admin", "guru"] },
    ],
>>>>>>> origin/development-test
  },
];

const DEFAULT_ROLE_RULES: Record<
  Role,
  { hiddenGroups?: string[]; hiddenSubItems?: string[] }
> = {
  admin: {},
  guru: {
    hiddenSubItems: ["Tahun Ajaran", "Mata Pelajaran","User","Guru","Kelas"],
  },
  siswa: {
    hiddenGroups: ["Keanggotaan"],
    hiddenSubItems: [
      "Tahun Ajaran",
      "Mata Pelajaran",
      "Rekap Nilai",
      "Catatan Presensi",
    ],
  },
};

export function filterNavItemsByRole(
  items: NavItem[],
  role?: string | null,
): NavItem[] {
  const normalizedRole = (role ?? "").toLowerCase() as Role | "";

  return items.reduce<NavItem[]>((acc, item) => {
    if (item.roles && item.roles.length > 0) {
      if (!normalizedRole || !item.roles.includes(normalizedRole)) {
        return acc;
      }
    } else if (normalizedRole && normalizedRole in DEFAULT_ROLE_RULES) {
      const rule = DEFAULT_ROLE_RULES[normalizedRole];
      if (rule.hiddenGroups?.includes(item.label)) {
        return acc;
      }
    }

    if (item.items && item.items.length > 0) {
      const filteredSubItems = item.items.filter((sub) => {
        if (sub.roles && sub.roles.length > 0) {
          return Boolean(normalizedRole && sub.roles.includes(normalizedRole));
        }
        if (normalizedRole && normalizedRole in DEFAULT_ROLE_RULES) {
          const rule = DEFAULT_ROLE_RULES[normalizedRole];
          if (rule.hiddenSubItems?.includes(sub.label)) {
            return false;
          }
        }
        return true;
      });

      if (filteredSubItems.length === 0 && !item.href) {
        return acc;
      }

      acc.push({
        ...item,
        items: filteredSubItems,
      });
      return acc;
    }

    acc.push(item);
    return acc;
  }, []);
}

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

function findGroupByPathname(navItems: NavItem[], pathname: string): string | null {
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
    <div className="mt-auto shrink-0 border-t pt-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              aria-label="Menu akun"
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left hover:bg-muted",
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
<<<<<<< HEAD
          className="w-56 bg-card"
=======
          className="w-56 rounded-lg"
>>>>>>> origin/development-test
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
          "mb-4 flex shrink-0 items-center gap-2.5",
          effectiveCollapsed && "flex-col",
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <GraduationCap className="size-6" aria-hidden />
        </span>
        {!effectiveCollapsed && (
          <span className="whitespace-nowrap text-[17px] font-extrabold">
            SIM Sekolah
          </span>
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
              className={cn("size-4", collapsed && "rotate-180")}
            />
          </Button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Navigasi utama">
        {navItems.map(({ label, icon: Icon, href, items }) => {
          const isDirectActive = Boolean(
            href && !items && pathname.startsWith(href),
          );
          const isGroupActive = activeMenu === label;
          const isOpen = openGroups.includes(label);

          const itemCls = cn(
            "flex h-11 w-full cursor-pointer items-center gap-3 whitespace-nowrap rounded-lg px-3 text-sm font-semibold hover:bg-muted",
            effectiveCollapsed && "justify-center px-0",
            (isDirectActive || isGroupActive) &&
              "bg-accent text-accent-foreground shadow-[inset_3px_0_0_var(--primary)]",
          );

          return (
            <div key={label}>
              {items ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(label)}
                  title={label}
                  aria-expanded={isOpen}
                  className={itemCls}
                >
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  {!effectiveCollapsed && (
                    <>
                      <span className="flex-1 text-left">{label}</span>
                      <ChevronDown
                        className={cn("ml-auto size-4 shrink-0", isOpen && "rotate-180")}
                      />
                    </>
                  )}
                </button>
              ) : (
                <Link
                  to={href ?? "/dashboard"}
                  title={label}
                  onClick={() => isMobile && onMobileClose?.()}
                  className={itemCls}
                >
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  {!effectiveCollapsed && (
                    <span className="flex-1 text-left">{label}</span>
                  )}
                </Link>
              )}

              {items && isOpen && !effectiveCollapsed && (
                <div className="my-1 ml-5 flex flex-col border-l pl-3">
                  {items.map((sub) => {
                    const subActive = Boolean(
                      sub.href && pathname.startsWith(sub.href),
                    );
                    const cls = cn(
                      "rounded-lg px-2.5 py-2 text-left text-[13px] font-medium whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground",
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
      </nav>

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
  const visibleNavItems = useMemo(
    () => filterNavItemsByRole(navItems, user?.role),
    [navItems, user?.role],
  );

  const resolvedActiveMenu =
    activeMenu ??
    visibleNavItems.find((item) => {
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
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col gap-1 overflow-y-auto border-r bg-card p-3 md:flex",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggle={onToggle}
          activeMenu={resolvedActiveMenu}
          navItems={visibleNavItems}
          user={user}
          onLogout={onLogout}
          settingsHref={settingsHref}
        />
      </aside>

      {/* Mobile & Tablet (< md) Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={onMobileClose}
            className="fixed inset-0 bg-black/50"
          />
          <aside className="fixed inset-y-0 left-0 z-10 flex w-[272px] max-w-[85vw] flex-col gap-1 overflow-y-auto border-r bg-card p-3 shadow-2xl">
            <SidebarContent
              collapsed={false}
              isMobile
              onToggle={onToggle}
              onMobileClose={onMobileClose}
              activeMenu={resolvedActiveMenu}
              navItems={visibleNavItems}
              user={user}
              onLogout={onLogout}
              settingsHref={settingsHref}
            />
          </aside>
        </div>
      )}
    </>
  );
}