import { Loader2 } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router";
import type { Role } from "@shareit/shared";
import { useAuth } from "@/context/AuthContext";
import { getHomeByRole, hasRoleAccess } from "@/features/auth/role-access";

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}

interface ProtectedRouteProps {
  allowedRoles?: Role[];
  loginPath?: string;
}


// Melindungi route yang membutuhkan login, dan opsional membatasi berdasarkan role.

export function ProtectedRoute({
  allowedRoles,
  loginPath = "/login",
}: ProtectedRouteProps) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (!hasRoleAccess(user.role, allowedRoles)) {
    return <Navigate to={getHomeByRole(user.role)} replace />;
  }

  return <Outlet />;
}

// Mencegah user yang sudah login membuka kembali halaman seperti /login.
export function GuestRoute() {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <AuthLoadingScreen />;
  }

  if (user) {
    const state = location.state as { from?: string } | null;
    const redirectTarget =
      state?.from && state.from !== "/login"
        ? state.from
        : getHomeByRole(user.role);

    return <Navigate to={redirectTarget} replace />;
  }

  return <Outlet />;
}