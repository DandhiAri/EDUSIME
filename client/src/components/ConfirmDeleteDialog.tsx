// src/components/ConfirmDeleteDialog.tsx — dialog konfirmasi hapus yang bisa dipakai semua fitur
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DANGER_BTN } from "@/features/users/user-ui";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  title: string;
  name?: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({ open, title, name, busy, onCancel, onConfirm }: Props) {
  return (
    <Dialog open={open} onOpenChange={(o) => !busy && !o && onCancel()}>
      <DialogContent className="gap-5 rounded-2xl border bg-card p-6 sm:max-w-sm">
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="text-lg font-extrabold">{title}</DialogTitle>
          <DialogDescription className="text-[13px]">
            <b className="text-foreground">{name}</b> akan dihapus permanen dan tidak bisa dikembalikan.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button type="button" variant="outline" disabled={busy} onClick={onCancel} className="h-11 px-5 font-semibold">Batal</Button>
          <Button type="button" variant="outline" disabled={busy} onClick={onConfirm} className={cn("h-11 gap-2 px-5 font-bold", DANGER_BTN)}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" aria-hidden />}Ya, hapus
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}