import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Eye, EyeOff, GraduationCap, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/api/auth";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoginArt } from "@/components/LoginArt";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to="/dashboard" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(identifier.trim(), password, remember);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Email/NIP/NIS atau kata sandi salah."
          : err instanceof Error
            ? err.message
            : "Gagal masuk."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center bg-[#DCE4F2] p-4 text-foreground transition-colors dark:bg-slate-950 lg:p-10">
      <div className="max-lg:contents lg:grid lg:h-[780px] lg:w-full lg:max-w-[1320px] lg:grid-cols-[1fr_1.16fr] lg:overflow-hidden lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:shadow-2xl">
        <aside
          className="relative bg-[#0B1B3A] max-lg:absolute max-lg:inset-0 lg:order-2 dark:bg-[#071126]"
          aria-hidden="true"
        >
          <LoginArt />
          <span className="absolute bottom-5 right-5 hidden rounded-lg bg-warning px-3.5 py-2 text-[13px] font-bold text-[#1E293B] sm:block">
            TA 2026/2027
          </span>
        </aside>

        <motion.main
          initial={{ opacity: 0, y: 21 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 w-full max-w-[480px] rounded-2xl bg-card p-7 text-card-foreground shadow-2xl max-lg:mx-auto sm:p-9 lg:order-1 lg:grid lg:max-w-none lg:place-items-center lg:rounded-none lg:p-14 lg:shadow-none"
        >
          <form
            onSubmit={onSubmit}
            className="w-full lg:max-w-[420px]"
            noValidate
          >
            <div className="mb-9 flex items-center gap-3 text-xl font-extrabold normal-case">
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
                <GraduationCap className="size-6" aria-hidden />
              </span>
              SIM Sekolah
            </div>

            <h1 className="text-[26px] font-extrabold tracking-tight normal-case sm:text-[32px]">
              Selamat datang kembali!
            </h1>
            <p className="mb-6 mt-2 text-sm text-muted-foreground normal-case">
              Masuk untuk mengelola data akademik dan administrasi sekolah.
            </p>

            <div className="space-y-1.5">
              <Label
                htmlFor="identifier"
                className="text-[13px] font-bold normal-case"
              >
                Email / NIP / NIS{" "}
                <span className="text-destructive-text">*</span>
              </Label>
              <Input
                id="identifier"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Masukkan email, NIP, atau NIS"
              />
            </div>

            <div className="mt-4 space-y-1.5">
              <Label
                htmlFor="password"
                className="text-[13px] font-bold normal-case"
              >
                Kata sandi <span className="text-destructive-text">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="pr-12"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShow((s) => !s)}
                  aria-label={
                    show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                  className="absolute right-1 top-1 size-10 text-muted-foreground hover:bg-transparent hover:text-foreground"
                >
                  {show ? (
                    <EyeOff className="size-5" />
                  ) : (
                    <Eye className="size-5" />
                  )}
                </Button>
              </div>
            </div>

            <div className="my-4 flex items-center justify-between text-[13px]">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(v === true)}
                  className="size-[18px] rounded-[4px]"
                />
                <Label
                  htmlFor="remember"
                  className="cursor-pointer text-[13px] font-medium normal-case"
                >
                  Ingat saya
                </Label>
              </div>
              <a
                href="#"
                className="font-semibold text-primary normal-case hover:underline"
              >
                Lupa kata sandi?
              </a>
            </div>

            {error && (
              <Alert variant="destructive" className="mb-3" role="alert">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="h-12 w-full rounded-lg text-[15px] font-bold normal-case text-white"
              disabled={loading || !identifier || !password}
            >
              {loading && (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              )}
              {loading ? "Memproses…" : "Masuk"}
            </Button>
          </form>
        </motion.main>
      </div>
    </div>
  );
}