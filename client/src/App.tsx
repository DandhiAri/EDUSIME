import { lazy } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { GuestRoute, ProtectedRoute } from "#components/RouteGuard";

const Login = lazy(() => import("@/section/login"));
const Dashboard = lazy(() => import("@/section/admin/dashboard"));
const UserIndexPage = lazy(() => import("@/section/keanggotaan/users/user-index"));
const StudentIndexPage = lazy(() => import("@/section/keanggotaan/siswa/siswa-index"));
const ClassroomIndexPage = lazy(() => import("@/section/keanggotaan/kelas/kelas-index"));
const TeacherIndexPage = lazy(() => import("@/section/keanggotaan/guru/guru-index"));

function Protected() {
  const { user, initializing } = useAuth();
  if (initializing) return null;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>
          <Route element={<Protected />}>
            <Route element={<ProtectedRoute allowedRoles={["admin", "guru"]} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/siswa" element={<StudentIndexPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["admin"]}/>}>
              <Route path="/users" element={<UserIndexPage />} />
              <Route path="/kelas" element={<ClassroomIndexPage />} />
              <Route path="/guru" element={<TeacherIndexPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["siswa"]}/>}>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
