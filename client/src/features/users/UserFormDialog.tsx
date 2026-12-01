// src/features/users/UserFormDialog.tsx
import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, KeyRound, Loader2, Mail, Phone, ShieldCheck, type LucideIcon } from "lucide-react";
import type { Role, User } from "@shareit/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { EMPTY_FORM, ROLE_BADGE, SELECT_CONTENT, SELECT_ITEM, SELECT_TRIGGER, getErrMsg, validateForm, type FormState } from "./user-ui";

interface Props {
  open: boolean;
  editingUser: User | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (form: FormState) => Promise<void>;
}

function Field({ id, label, required, hint, children }: { id: string; label: string; required?: boolean; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-bold">
        {label} {required && <span className="text-destructive-text">*</span>}
        {hint && <span className="font-normal text-muted-foreground"> {hint}</span>}
      </Label>
      {children}
    </div>
  );
}

function IconInput({ icon: Icon, className, children, ...p }: InputHTMLAttributes<HTMLInputElement> & { icon: LucideIcon }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input className={cn("h-11 pl-10", className)} {...p} />
      {children}
    </div>
  );
}

export function UserFormDialog({ open, editingUser, onOpenChange, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const isEdit = editingUser !== null;

  useEffect(() => {
    if (!open) return;
    setForm(editingUser ? { name: editingUser.name, email: editingUser.email, number_phone: editingUser.number_phone, role: editingUser.role, password: "" } : EMPTY_FORM);
    setError("");
    setShowPw(false);
  }, [open, editingUser]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((p) => ({ ...p, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const msg = validateForm(form, isEdit);
    if (msg) return setError(msg);
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(form);
      onOpenChange(false);
    } catch (err) {
      setError(getErrMsg(err, isEdit ? "Gagal memperbarui akun user." : "Gagal membuat akun user baru."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !submitting && onOpenChange(o)}>
      <DialogContent className="gap-5 rounded-2xl border bg-card p-6 sm:max-w-lg">
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="text-lg font-extrabold">{isEdit ? "Ubah Akun User" : "Tambah Akun User"}</DialogTitle>
          <DialogDescription className="text-[13px]">
            {isEdit ? "Perbarui data akun. Kosongkan password jika tidak ingin mengubahnya." : "Buat akun baru untuk Admin, Guru, atau Siswa."}
          </DialogDescription>
        </DialogHeader>

        <form id="user-form" onSubmit={(e) => void handleSubmit(e)} className="grid gap-4" noValidate>
          <Field id="user-name" label="Nama Lengkap" required>
            <Input id="user-name" required autoComplete="off" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Contoh: Nadia Kusuma" className="h-11" />
          </Field>
          <Field id="user-email" label="Email" required>
            <IconInput icon={Mail} id="user-email" type="email" required autoComplete="off" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="nama@sekolah.sch.id" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="user-phone" label="Nomor Telepon" required>
              <IconInput icon={Phone} id="user-phone" type="tel" inputMode="tel" required value={form.number_phone} onChange={(e) => set("number_phone", e.target.value)} placeholder="081234567890" className="tabular-nums" />
            </Field>
            <Field id="user-role" label="Role">
              <Select value={form.role} onValueChange={(v) => set("role", v as Role)}>
                <SelectTrigger id="user-role" className={SELECT_TRIGGER}>
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-muted-foreground" aria-hidden />
                    <SelectValue placeholder="Pilih role">{ROLE_BADGE[form.role].label}</SelectValue>
                  </span>
                </SelectTrigger>
                <SelectContent className={SELECT_CONTENT}>
                  {(["admin", "guru", "siswa"] as Role[]).map((r) => <SelectItem key={r} value={r} className={SELECT_ITEM}>{ROLE_BADGE[r].label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field id="user-pw" label="Password" required={!isEdit} hint={isEdit ? "(opsional)" : undefined}>
            <IconInput icon={KeyRound} id="user-pw" type={showPw ? "text" : "password"} required={!isEdit} autoComplete="new-password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Minimal 6 karakter" className="pr-12">
              <Button type="button" variant="ghost" size="icon" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Sembunyikan password" : "Tampilkan password"} className="absolute right-1 top-1 size-9 text-muted-foreground hover:bg-transparent hover:text-foreground">
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </IconInput>
          </Field>
          {error && <Alert variant="destructive" role="alert"><AlertDescription className="text-destructive-text">{error}</AlertDescription></Alert>}
        </form>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button type="button" variant="outline" disabled={submitting} onClick={() => onOpenChange(false)} className="h-11 px-5 font-semibold">Batal</Button>
          <Button type="submit" form="user-form" disabled={submitting} className="h-11 gap-2 px-5 font-bold">
            {submitting && <Loader2 className="size-4 animate-spin" />}{isEdit ? "Simpan Perubahan" : "Simpan Akun"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}