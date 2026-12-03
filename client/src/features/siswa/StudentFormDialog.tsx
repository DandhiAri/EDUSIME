import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { User } from "@shareit/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SELECT_CONTENT, SELECT_ITEM, SELECT_TRIGGER, getErrMsg } from "@/features/users/user-ui";
import type { Classroom, Student } from "@shareit/shared";
import { EMPTY_STUDENT, GENDERS, RELIGIONS, toDateInput, validateStudent, type StudentForm } from "./student-ui";

interface Props {
  open: boolean;
  editing: Student | null;
  classrooms: Classroom[];
  accounts: User[];
  onOpenChange: (open: boolean) => void;
  onSubmit: (form: StudentForm) => Promise<void>;
}

function Field({ id, label, className, children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label htmlFor={id} className="text-[13px] font-bold">{label} <span className="text-destructive-text">*</span></Label>
      {children}
    </div>
  );
}

function Pick<T extends string>({ id, value, onChange, options, placeholder }: { id: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; placeholder: string }) {
  const label = options.find((o) => o.value === value)?.label;
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger id={id} className={SELECT_TRIGGER}><SelectValue placeholder={placeholder}>{label}</SelectValue></SelectTrigger>
      <SelectContent className={SELECT_CONTENT}>
        {options.map((o) => <SelectItem key={o.value} value={o.value} className={SELECT_ITEM}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function StudentFormDialog({ open, editing, classrooms, accounts, onOpenChange, onSubmit }: Props) {
  const [form, setForm] = useState<StudentForm>(EMPTY_STUDENT);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isEdit = editing !== null;

  useEffect(() => {
    if (!open) return;
    setForm(editing ? { nis: editing.nis, nisn: editing.nisn, name: editing.name, jenis_kelamin: editing.jenis_kelamin, tanggal_lahir: toDateInput(editing.tanggal_lahir), tempat_lahir: editing.tempat_lahir, agama: editing.agama, no_hp: editing.no_hp, alamat: editing.alamat, userId: editing.userId, classroomId: editing.classroomId } : EMPTY_STUDENT);
    setError("");
  }, [open, editing]);

  const set = <K extends keyof StudentForm>(k: K, v: StudentForm[K]) => setForm((p) => ({ ...p, [k]: v }));
  const text = <K extends keyof StudentForm,>(k: K) => ({ value: String(form[k] ?? ""), onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value as StudentForm[K]) });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const msg = validateStudent(form);
    if (msg) return setError(msg);
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(form);
      onOpenChange(false);
    } catch (err) {
      setError(getErrMsg(err, isEdit ? "Gagal memperbarui data siswa." : "Gagal menambah siswa baru."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !submitting && onOpenChange(o)}>
      <DialogContent className="max-h-[92vh] gap-5 overflow-y-auto rounded-2xl border bg-card p-6 sm:max-w-2xl">
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="text-lg font-extrabold">{isEdit ? "Ubah Data Siswa" : "Tambah Siswa"}</DialogTitle>
          <DialogDescription className="text-[13px]">Semua kolom bertanda * wajib diisi.</DialogDescription>
        </DialogHeader>

        <form id="student-form" onSubmit={(e) => void handleSubmit(e)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Field id="s-name" label="Nama Lengkap" className="sm:col-span-2"><Input id="s-name" required autoComplete="off" placeholder="Contoh: Aditya Pratama" className="h-11" {...text("name")} /></Field>
          <Field id="s-nis" label="NIS"><Input id="s-nis" required inputMode="numeric" placeholder="2410123" className="h-11 tabular-nums" {...text("nis")} /></Field>
          <Field id="s-nisn" label="NISN"><Input id="s-nisn" required inputMode="numeric" placeholder="0081234567" className="h-11 tabular-nums" {...text("nisn")} /></Field>
          <Field id="s-gender" label="Jenis Kelamin"><Pick id="s-gender" value={form.jenis_kelamin} onChange={(v) => set("jenis_kelamin", v)} options={GENDERS.map((g) => ({ value: g, label: g }))} placeholder="Pilih jenis kelamin" /></Field>
          <Field id="s-religion" label="Agama"><Pick id="s-religion" value={form.agama} onChange={(v) => set("agama", v)} options={RELIGIONS.map((g) => ({ value: g, label: g }))} placeholder="Pilih agama" /></Field>
          <Field id="s-pob" label="Tempat Lahir"><Input id="s-pob" required className="h-11" placeholder="Bandung" {...text("tempat_lahir")} /></Field>
          <Field id="s-dob" label="Tanggal Lahir"><Input id="s-dob" type="date" required className="h-11" value={toDateInput(form.tanggal_lahir)} onChange={(e) => set("tanggal_lahir", e.target.value)} /></Field>
          <Field id="s-phone" label="Nomor HP"><Input id="s-phone" type="tel" inputMode="tel" required className="h-11 tabular-nums" placeholder="081234567890" {...text("no_hp")} /></Field>
          <Field id="s-class" label="Kelas"><Pick id="s-class" value={form.classroomId} onChange={(v) => set("classroomId", v)} options={classrooms.map((c) => ({ value: c._id, label: c.name }))} placeholder="Pilih kelas" /></Field>
          <Field id="s-user" label="Akun User (role siswa)" className="sm:col-span-2"><Pick id="s-user" value={form.userId} onChange={(v) => set("userId", v)} options={accounts.map((u) => ({ value: (u as User & { _id?: string })._id ?? "", label: `${u.name} · ${u.email}` }))} placeholder="Pilih akun siswa" /></Field>
          <Field id="s-address" label="Alamat" className="sm:col-span-2">
            <Textarea id="s-address" required rows={3} value={form.alamat} onChange={(e) => set("alamat", e.target.value)} placeholder="Jalan, kelurahan, kecamatan, kota" className="min-h-24 rounded-lg border-input bg-card text-sm" />
          </Field>
          {error && <Alert variant="destructive" role="alert" className="sm:col-span-2"><AlertDescription className="text-destructive-text">{error}</AlertDescription></Alert>}
        </form>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button type="button" variant="outline" disabled={submitting} onClick={() => onOpenChange(false)} className="h-11 px-5 font-semibold">Batal</Button>
          <Button type="submit" form="student-form" disabled={submitting} className="h-11 gap-2 px-5 font-bold">
            {submitting && <Loader2 className="size-4 animate-spin" />}{isEdit ? "Simpan Perubahan" : "Simpan Siswa"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}