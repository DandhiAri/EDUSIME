import { useCallback, useEffect, useState } from "react";
import type { Classroom, Student, User } from "@shareit/shared";
import { getClassrooms } from "@/api/classroom";
import { createStudent, deleteStudent, getStudents, updateStudent } from "@/api/student";
import { getUsers } from "@/api/users";
import {
  getStudentId,
  resolveId,
  toPayload,
  withResolvedId,
  type HasId,
  type StudentForm,
  type StudentRow,
} from "@/features/siswa/student-ui";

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

export function useStudents() {
  const [students, setStudents] = useState<StudentRow[]>([]);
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
      const [rawStudents, rawClassrooms, rawUsers] = await Promise.all([
        getStudents(),
        getClassrooms().catch(() => []),
        getUsers().catch(() => ({ data: [] })),
      ]);

      const nextStudents = toList<StudentRow>(rawStudents);
      const nextClassrooms = toList<ClassroomItem>(rawClassrooms);
      const nextAccounts = extractList<User>(rawUsers).filter(
        (u) => String((u as User & { role?: string }).role ?? "").toLowerCase() === "siswa",
      );

      setStudents(nextStudents);
      setClassrooms(nextClassrooms);
      setAccounts(nextAccounts);

      setSelectedId((prev) => {
        const candidate = preferredId ?? prev;
        return candidate && nextStudents.some((s) => getStudentId(s) === candidate)
          ? candidate
          : getStudentId(nextStudents[0] ?? {});
      });
    } catch (err) {
      setError(getErrorMessage(err, "Gagal memuat data siswa."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const save = useCallback(
    async (editing: Student | null, form: StudentForm) => {
      setError("");
      const payload = toPayload(form);
      const currentId = editing ? getStudentId(editing) : "";

      try {
        let nextSelectedId = currentId;
        if (editing) {
          await updateStudent(currentId, payload);
        } else {
          const created = await createStudent(payload);
          nextSelectedId = resolveId(created as HasId);
        }
        await fetchAll(nextSelectedId || undefined);
      } catch (err) {
        const msg = getErrorMessage(
          err,
          editing ? "Gagal memperbarui data siswa." : "Gagal menambahkan siswa.",
        );
        setError(msg);
        throw new Error(msg, { cause: err });
      }
    },
    [fetchAll],
  );

  const remove = useCallback(
    async (target: Student) => {
      const id = getStudentId(target);
      if (!id) return;
      setDeletingId(id);
      setError("");
      try {
        await deleteStudent(id);
        await fetchAll(selectedId === id ? undefined : selectedId);
      } catch (err) {
        setError(getErrorMessage(err, "Gagal menghapus data siswa."));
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
    students,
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