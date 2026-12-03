import { useCallback, useEffect, useState } from "react";
import type { Classroom } from "@shareit/shared";
import { getClassrooms, createClassroom,updateClassroom,deleteClassroom } from "@/api/classroom";
import { getClassroomId, resolveId, toPayload, withResolvedId, type ClassroomForm, type ClassroomRow } from "@/features/kelas/classroom-ui";
import type { HasId } from "@/features/kelas/classroom-ui";

export type ClassroomItem = Classroom & { _id: string };

const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

const toList = <T extends { _id?: string; id?: string }>(raw: unknown): Array<T & { _id: string }> => {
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

export function useClassrooms() {
    const [classrooms, setClassrooms] = useState<ClassroomRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedId, setSelectedId] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const fetchAll = useCallback(async (preferredId?: string) => {
        setLoading(true);
        setError("");
        try {
            const res = await getClassrooms();
            const nextClassrooms = toList<Classroom>(res);

            setClassrooms(toList<Classroom>(res));
            setSelectedId((prev) => {
        const candidate = preferredId ?? prev;
        return candidate && nextClassrooms.some((c) => getClassroomId(c) === candidate)
          ? candidate
          : getClassroomId(nextClassrooms[0] ?? {});
      });
        } catch (err) {
            setError(getErrorMessage(err, "Failed to fetch classrooms"));
        } finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        void fetchAll();
    }, [fetchAll]);
    
    const save = useCallback(
        async (editing: Classroom | null, form : ClassroomForm) => {
            setError("");
            const payload = toPayload(form);
            const currentId = editing ? getClassroomId(editing) : undefined;

            try {
                let nextSelectedId = currentId;
                if (currentId) {
                    await updateClassroom(currentId, payload);
                } else {
                    const created = await createClassroom(payload);
                    nextSelectedId = resolveId(created as HasId);
                }
                await fetchAll(nextSelectedId || undefined);
            } catch (err) {
                const msg = getErrorMessage(err, editing ? "Gagal mengedit kelas" : "Gagal menambah kelas");
                setError(msg);
                throw new Error(msg,{ cause: err});
            }
        },[fetchAll],
    );

    const remove = useCallback(
        async(target: Classroom) => {
            const id = getClassroomId(target);
            if(!id) return;
            setDeletingId(id);
            setError("");
            try {
                await deleteClassroom(id);
                await fetchAll(selectedId === id ? undefined : selectedId);
            } catch (err) {
                const msg = getErrorMessage(err, "Gagal menghapus kelas");
                setError(msg);
                throw new Error(msg,{ cause: err});
            } finally {
                setDeletingId(null);
            }
        },[fetchAll, selectedId],
    );

    return {
        selectedId,
        setSelectedId,
        classrooms,
        loading,
        error,
        deletingId,
        save,
        remove
    }
}
