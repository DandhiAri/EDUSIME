import { useCallback, useEffect, useState } from "react";
import type { Classroom, CreateTeacherInput, Teacher, UpdateTeacherInput, User } from "@shareit/shared";
import { getClassrooms } from "@/api/classroom";
import { createTeacher, deleteTeacher, getTeachers, updateTeacher } from "@/api/teacher";
import { getUsers } from "@/api/users";
import {
  getTeacherId,
  resolveId,
  toPayload,
  withResolvedId,
  type HasId,
  type TeacherForm,
  type TeacherRow,
} from "@/features/guru/teacher-ui";

export type ClassroomItem = Classroom & HasId & { _id: string; name?: string };

type ListEnvelope<T> = { data?: T[] } | T[];

const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

const toList = <T extends HasId>(raw: unknown): Array<T & { _id: string }> => {
  if (!raw) return [];
  if (Array.isArray(raw)) return (raw as T[]).map(withResolvedId);
  if (typeof raw === "object" && "data" in raw) {
    const inner = (raw as { data?: unknown }).data;
    if (Array.isArray(inner)) return (inner as T[]).map(withResolvedId);
    if (inner && typeof inner === "object") return [withResolvedId(inner as T)];
    return [];
  }
  return typeof raw === "object" ? [withResolvedId(raw as T)] : [];
};

const extractList = <T extends HasId>(res: ListEnvelope<T>): Array<T & { _id: string }> => {
  const list = Array.isArray(res) ? res : (res?.data ?? []);
  return list.map(withResolvedId);
};

export function useTeachers() {
  const [teachers, setTeachers] = useState<TeacherRow[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomItem[]>([]);
  const [accounts, setAccounts] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchAll = useCallback(async (preferredId?: string) => {
    setLoading(true);
    setError("");
    try {
      const [rawTeachers, rawClassrooms, rawUsers] = await Promise.all([
        getTeachers(),
        getClassrooms().catch(() => []),
        getUsers().catch(() => ({ data: [] })),
      ]);

      const nextTeachers = toList<TeacherRow>(rawTeachers);
      const nextClassrooms = toList<ClassroomItem>(rawClassrooms);
      const nextAccounts = extractList<User>(rawUsers).filter(
        (u) => String((u as User & { role?: string }).role ?? "").toLowerCase() === "guru",
      );

      setTeachers(nextTeachers);
      setClassrooms(nextClassrooms);
      setAccounts(nextAccounts);

      setSelectedId((prev) => {
        const candidate = preferredId ?? prev;
        return candidate && nextTeachers.some((t) => getTeacherId(t) === candidate)
          ? candidate
          : getTeacherId(nextTeachers[0] ?? {});
      });
    } catch (err) {
      setError(getErrorMessage(err, "Gagal memuat data guru."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const save = useCallback(
    async (editing: Teacher | null, form: TeacherForm) => {
      setError("");
      const payload = toPayload(form);
      const currentId = editing ? getTeacherId(editing) : "";

      try {
        let nextSelectedId = currentId;
        if (editing) {
          await updateTeacher(currentId, payload as unknown as UpdateTeacherInput);
        } else {
          const created = await createTeacher(payload as unknown as CreateTeacherInput);
          nextSelectedId = resolveId(created as HasId);
        }
        await fetchAll(nextSelectedId || undefined);
      } catch (err) {
        const msg = getErrorMessage(
          err,
          editing ? "Gagal memperbarui data guru." : "Gagal menambahkan guru.",
        );
        setError(msg);
        throw new Error(msg, { cause: err });
      }
    },
    [fetchAll],
  );

  const remove = useCallback(
    async (target: Teacher) => {
      const id = getTeacherId(target);
      if (!id) return;
      setDeletingId(id);
      setError("");
      try {
        await deleteTeacher(id);
        await fetchAll(selectedId === id ? undefined : selectedId);
      } catch (err) {
        setError(getErrorMessage(err, "Gagal menghapus data guru."));
      } finally {
        setDeletingId(null);
      }
    },
    [fetchAll, selectedId],
  );

  const classNameOf = useCallback(
    (classroomId: string) =>
      classrooms.find((c) => resolveId(c) === classroomId)?.name ?? classroomId,
    [classrooms],
  );

  const accountOf = useCallback(
    (userId: string) =>
      accounts.find((u) => resolveId(u as User & HasId) === userId),
    [accounts],
  );

  return {
    teachers,
    classrooms,
    accounts,
    loading,
    error,
    selectedId,
    setSelectedId,
    deletingId,
    save,
    remove,
    classNameOf,
    accountOf,
  };
}