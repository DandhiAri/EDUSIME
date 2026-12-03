import { z } from "zod"

export const createStudentSchema = z.object({
    nis: z.string().min(1),
    nisn: z.string().min(1),
    name: z.string().min(1),
    jenis_kelamin: z.enum(["Laki-laki","Perempuan"]),
    tempat_lahir: z.string().min(1),
    tanggal_lahir: z.coerce.date(),
    agama: z.string().min(1),
    no_hp: z.string().min(12),
    alamat: z.string(),
    userId: z.string().min(1),
    classroomId: z.string().min(1),
})

export const updateStudentSchema = createStudentSchema.partial()

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;

export interface Student {
    _id: string
    nis: string,
    nisn: string,
    name: string,
    jenis_kelamin: "Laki-laki" | "Perempuan",
    no_hp: string,
    alamat: string,
    tempat_lahir: string,
    tanggal_lahir: Date,
    agama: string,
    userId: string,
    classroomId: string,
    createdAt: Date,
    updatedAt: Date
}