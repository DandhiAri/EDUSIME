// src/features/users/DeleteUserDialog.tsx
import { Loader2, Trash2 } from "lucide-react";
import type { User } from "@shareit/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { DANGER_BTN } from "./user-ui";

interface Props {
  target: User | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteUserDialog({ target, busy, onCancel, onConfirm }: Props) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !busy && !open && onCancel()}>
      <DialogContent className="gap-5 rounded-2xl border bg-card p-6 sm:max-w-sm">
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="text-lg font-extrabold">Hapus akun ini?</DialogTitle>
          <DialogDescription className="text-[13px]">
            Akun <b className="text-foreground">{target?.name}</b> akan dihapus permanen dan tidak bisa dikembalikan.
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