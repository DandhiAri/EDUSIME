// src/hooks/useUsers.ts — semua pengambilan data & aksi CRUD akun user (sumber: src/api/users.ts)
import { useCallback, useEffect, useState } from "react";
import type { CreateUserInput, UpdateUserInput, User } from "@shareit/shared";
import { createUser, deleteUser, getUser, getUsers, updateUser } from "@/api/users";
import { getErrMsg, getId, type FormState } from "@/features/users/user-ui";

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async (preferredId?: string) => {
    setLoading(true);
    setError("");
    try {
      const data  = (await getUsers()) ?? [];
      setUsers(data);
      setSelectedId((prev) => {
        const target = preferredId ?? prev;
        return data.some((u) => getId(u) === target) ? target : data[0] ? getId(data[0]) : "";
      });
    } catch (err) {
      setError(getErrMsg(err, "Gagal memuat daftar akun user."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  // ambil detail terbaru untuk akun yang dipilih
  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    getUser(selectedId)
      .then((data ) => {
        if (active && data) setUsers((prev) => prev.map((u) => (getId(u) === selectedId ? { ...u, ...data } : u)));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [selectedId]);

  /** Tambah (editing = null) atau ubah akun. Melempar error bila gagal agar bisa ditampilkan di form. */
  const save = useCallback(async (editing: User | null, f: FormState) => {
    const base = { name: f.name.trim(), email: f.email.trim(), number_phone: f.number_phone.trim(), role: f.role };
    if (editing) {
      const id = getId(editing);
      const payload: UpdateUserInput = { ...base, ...(f.password.trim() ? { password: f.password.trim() } : {}) };
      await updateUser(id, payload);
      await load(id);
    } else {
      const payload: CreateUserInput = { ...base, password: f.password };
      const created = await createUser(payload);
      await load(created ? getId(created as User) : undefined);
    }
  }, [load]);

  const remove = useCallback(async (u: User) => {
    const id = getId(u);
    if (!id) return;
    setDeletingId(id);
    setError("");
    try {
      await deleteUser(id);
      await load(selectedId === id ? undefined : selectedId);
    } catch (err) {
      setError(getErrMsg(err, "Gagal menghapus akun user."));
    } finally {
      setDeletingId(null);
    }
  }, [load, selectedId]);

  return { users, loading, error, selectedId, setSelectedId, deletingId, save, remove, reload: load };
}