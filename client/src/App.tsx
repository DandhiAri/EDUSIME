import { lazy } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router";
import { AuthProvider, useAuth } from "@/context/AuthContext";

const Login = lazy(() => import("@/section/login"));
const Dashboard = lazy(() => import("@/section/admin/dashboard"));
const UserIndexPage = lazy(() => import("@/section/keanggotaan/users/user-index"));
const StudentIndexPage = lazy(() => import("@/section/keanggotaan/siswa/siswa-index"));
const ClassroomIndexPage = lazy(() => import("@/section/keanggotaan/kelas/kelas-index"));
const TeacherIndexPage = lazy(() => import("@/section/keanggotaan/guru/guru-index"));
const TahunAjaranIndexPage = lazy(() => import("@/section/akademik/tahun_ajaran/index_tahun_ajaran"));
const SubjectIndexPage = lazy(() => import("@/section/akademik/mata_pelajaran/index_mata_pelajaran"));

function Protected() {
  const { user,initializing } = useAuth();
  if(initializing) return null;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Protected />}>
            <Route path="/dashboard" element={<Dashboard />}/>
            <Route path="/tahun_ajaran" element={<TahunAjaranIndexPage />} />
            <Route path="/pelajaran" element={<SubjectIndexPage />} />
            <Route path="/users" element={<UserIndexPage />} />
            <Route path="/siswa" element={<StudentIndexPage/>}/>
            <Route path="/kelas" element={<ClassroomIndexPage/>}/>
            <Route path="/guru" element={<TeacherIndexPage/>}/>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
