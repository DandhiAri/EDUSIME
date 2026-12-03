import type { Classroom, CreateClassroomInput, UpdateClassroomInput } from "@shareit/shared";

export type HasId = { _id?: string; id?: string };
export type ClassroomRow = Classroom & HasId;

export const resolveId = (item?: HasId | null): string => String(item?._id ?? item?.id ?? "");
export const withResolvedId = <T extends HasId>(item: T): T & { _id: string } => ({
  ...item,
  _id: resolveId(item),
});

export const getErrMsg = (err: unknown, fallback: string) => {
  const e = err as { response?: { data?: { message?: string } }; message?: string };
  return e?.response?.data?.message ?? e?.message ?? fallback;
};

export const getClassroomId = (c: Partial<Classroom>) => resolveId(c);

export interface ClassroomForm {
    name: string;
}

export const EMPTY_CLASSROOM: ClassroomForm = {
    name: "",
};

const trimStr = (v: string) => v.trim();

export const toPayload = (f: ClassroomForm): CreateClassroomInput | UpdateClassroomInput => ({
    name: trimStr(f.name),
});

const REQUIRED_FIELDS: ReadonlyArray<readonly [keyof ClassroomForm, string]> = [
    ["name", "Name is required"],
];

export const validateClassroom = (f: ClassroomForm): string => {
    const missing = REQUIRED_FIELDS.filter(([key]) => !f[key].trim());
    if (missing.length > 0) return missing[0][1];
    return "";
};