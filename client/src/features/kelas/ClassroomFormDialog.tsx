import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { Classroom } from "@shareit/shared";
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
import { EMPTY_CLASSROOM, validateClassroom,getErrMsg, type ClassroomForm } from "@/features/kelas/classroom-ui";

interface Props {
  open: boolean;
  editing: Classroom | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (form: ClassroomForm) => Promise<void>;
}

export function ClassroomFormDialog({
  open,
  editing,
  onOpenChange,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<ClassroomForm>(EMPTY_CLASSROOM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isEdit = editing !== null;

  useEffect(() => {
    if (!open) return;
    setForm(editing ? { name: editing.name ?? "" } : EMPTY_CLASSROOM);
    setError("");
  }, [open, editing]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationMsg = validateClassroom(form);
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await onSubmit(form);
      onOpenChange(false);
    } catch (err) {
      setError(
        getErrMsg(
          err,
          isEdit ? "Gagal memperbarui data kelas." : "Gagal menambahkan kelas baru.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !submitting && onOpenChange(nextOpen)}>
      <DialogContent className="gap-5 rounded-2xl border bg-card p-6 sm:max-w-md">
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="text-lg font-extrabold">
            {isEdit ? "Ubah Data Kelas" : "Tambah Kelas"}
          </DialogTitle>
          <DialogDescription className="text-[13px]">
            Kolom bertanda * wajib diisi.
          </DialogDescription>
        </DialogHeader>

        <form id="classroom-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="c-name" className="text-[13px] font-bold">
              Nama Kelas <span className="text-destructive-text">*</span>
            </Label>
            <Input
              id="c-name"
              required
              autoComplete="off"
              placeholder="Contoh: Kelas 10 RPL 1"
              className="h-11"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription className="text-destructive-text">{error}</AlertDescription>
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
            form="classroom-form"
            disabled={submitting}
            className="h-11 gap-2 px-5 font-bold"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {isEdit ? "Simpan Perubahan" : "Simpan Kelas"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}