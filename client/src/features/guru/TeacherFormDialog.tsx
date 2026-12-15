import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { Loader2 } from "lucide-react";
import type { Teacher, User } from "@shareit/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ClassroomRow } from "@/features/kelas/classroom-ui";
import {
  getErrMsg,
  SELECT_CONTENT,
  SELECT_ITEM,
  SELECT_TRIGGER,
} from "@/features/users/user-ui";
import {
  EMPTY_TEACHER,
  GENDERS,
  validateTeacher,
  type TeacherForm,
  type TeacherRow,
} from "./teacher-ui";

const NONE_CLASS = "__none__";

interface Props {
  open: boolean;
  editing: Teacher | null;
  accounts: User[];
  classrooms?: ClassroomRow[];
  onOpenChange: (open: boolean) => void;
  onSubmit: (form: TeacherForm) => Promise<void>;
}

function Field({
  id,
  label,
  required,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label htmlFor={id} className="text-[13px] font-bold">
        {label} {required && <span className="text-destructive-text">*</span>}
      </Label>
      {children}
    </div>
  );
}

function Pick<T extends string>({
  id,
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: {
  id: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  placeholder: string;
  disabled?: boolean;
}) {
  const label = options.find((o) => o.value === value)?.label;
  return (
    <Select
      value={value}
      onValueChange={(v) => onChange((v ?? "") as T)}
      disabled={disabled}
    >
      <SelectTrigger id={id} className={SELECT_TRIGGER}>
        <SelectValue placeholder={placeholder}>{label}</SelectValue>
      </SelectTrigger>
      <SelectContent className={SELECT_CONTENT}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className={SELECT_ITEM}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function TeacherFormDialog({
  open,
  editing,
  accounts,
  classrooms = [],
  onOpenChange,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<TeacherForm>(EMPTY_TEACHER);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isEdit = editing !== null;

  useEffect(() => {
    if (!open) return;
    const row = editing as Partial<TeacherRow> | null;
    setForm(
      row
        ? {
            nip: row.nip ?? "",
            nik: row.nik ?? "",
            name: row.name ?? "",
            jenis_kelamin: (row.jenis_kelamin ??
              "") as TeacherForm["jenis_kelamin"],
            no_hp: row.no_hp ?? "",
            alamat: row.alamat ?? "",
            userId: row.userId ?? "",
            classroomId: row.classroomId ?? "",
          }
        : EMPTY_TEACHER,
    );
    setError("");
  }, [open, editing]);

  const set = <K extends keyof TeacherForm>(k: K, v: TeacherForm[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const text = <K extends keyof TeacherForm>(k: K) => ({
    value: String(form[k] ?? ""),
    onChange: (e: ChangeEvent<HTMLInputElement>) =>
      set(k, e.target.value as TeacherForm[K]),
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const msg = validateTeacher(form);
    if (msg) return setError(msg);
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(form);
      onOpenChange(false);
    } catch (err) {
      setError(
        getErrMsg(
          err,
          isEdit ? "Gagal memperbarui data guru." : "Gagal menambah guru baru.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  const classOptions = [
    { value: NONE_CLASS, label: "Bukan wali kelas" },
    ...classrooms.map((c) => ({ value: c._id, label: c.name })),
  ];

  const accountOptions = accounts.map((u) => {
    const id = (u as User & { _id?: string })._id ?? "";
    const detail = u.email ? `${u.name} · ${u.email}` : u.name;
    return { value: id, label: detail };
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !submitting && onOpenChange(o)}>
      <DialogContent className="max-h-[92vh] gap-5 overflow-y-auto rounded-2xl border bg-card p-6 sm:max-w-2xl">
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="text-lg font-extrabold">
            {isEdit ? "Ubah Data Guru" : "Tambah Guru"}
          </DialogTitle>
          <DialogDescription className="text-[13px]">
            Kolom bertanda * wajib diisi. Wali kelas bersifat opsional.
          </DialogDescription>
        </DialogHeader>

        <form
          id="teacher-form"
          onSubmit={(e) => void handleSubmit(e)}
          className="grid gap-4 sm:grid-cols-2"
          noValidate
        >
          <Field
            id="t-name"
            label="Nama Lengkap"
            required
            className="sm:col-span-2"
          >
            <Input
              id="t-name"
              required
              autoComplete="off"
              placeholder="Contoh: Budi Santoso, S.Pd."
              className="h-11"
              {...text("name")}
            />
          </Field>

          <Field id="t-nip" label="NIP" required>
            <Input
              id="t-nip"
              required
              inputMode="numeric"
              placeholder="198501012010011001"
              className="h-11 tabular-nums"
              {...text("nip")}
            />
          </Field>

          <Field id="t-nik" label="NIK" required>
            <Input
              id="t-nik"
              required
              inputMode="numeric"
              placeholder="3509123456780001"
              className="h-11 tabular-nums"
              {...text("nik")}
            />
          </Field>

          <Field id="t-gender" label="Jenis Kelamin" required>
            <Pick
              id="t-gender"
              value={form.jenis_kelamin}
              onChange={(v) => set("jenis_kelamin", v)}
              options={GENDERS.map((g) => ({ value: g, label: g }))}
              placeholder="Pilih jenis kelamin"
              disabled={submitting}
            />
          </Field>

          <Field id="t-phone" label="Nomor HP" required>
            <Input
              id="t-phone"
              type="tel"
              inputMode="tel"
              required
              className="h-11 tabular-nums"
              placeholder="081234567890"
              {...text("no_hp")}
            />
          </Field>

          <Field id="t-class" label="Wali Kelas">
            <Pick
              id="t-class"
              value={form.classroomId || NONE_CLASS}
              onChange={(v) => set("classroomId", v === NONE_CLASS ? "" : v)}
              options={classOptions}
              placeholder="Bukan wali kelas"
              disabled={submitting}
            />
          </Field>

          <Field id="t-user" label="Akun User (role guru)" required>
            <Pick
              id="t-user"
              value={form.userId}
              onChange={(v) => set("userId", v)}
              options={accountOptions}
              placeholder="Pilih akun guru"
              disabled={submitting}
            />
          </Field>

          <Field
            id="t-address"
            label="Alamat"
            required
            className="sm:col-span-2"
          >
            <Textarea
              id="t-address"
              required
              rows={3}
              value={form.alamat}
              onChange={(e) => set("alamat", e.target.value)}
              placeholder="Jalan, kelurahan, kecamatan, kota"
              className="min-h-24 rounded-lg border-input bg-card text-sm"
            />
          </Field>

          {error && (
            <Alert variant="destructive" role="alert" className="sm:col-span-2">
              <AlertDescription className="text-destructive-text">
                {error}
              </AlertDescription>
            </Alert>
          )}
        </form>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={() => onOpenChange(false)}
            className="h-11 px-5 font-semibold"
          >
            Batal
          </Button>
          <Button
            type="submit"
            form="teacher-form"
            disabled={submitting}
            className="h-11 gap-2 px-5 font-bold"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {isEdit ? "Simpan Perubahan" : "Simpan Guru"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
