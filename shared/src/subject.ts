import { z } from "zod";

export const createSubjectSchema = z.object({
    code: z.string().min(1),
    name: z.string().min(1),
    kkm: z.string().min(1),
});

export const updateSubjectSchema = createSubjectSchema.partial();

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;

export interface Subject {
    _id: string,
    code: string,
    name: string,
    kkm: string,
}