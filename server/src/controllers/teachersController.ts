import { ObjectId } from "mongodb";
import { Request, Response } from "express";
import { teachersRepository } from "../repositories/teachers.repository";
import Teachers from "../models/teachers";
import { createTeacherSchema,updateTeacherSchema } from "@shareit/shared";
import type { Teacher as TeacherResponse } from "@shareit/shared";

function toTeacherResponse(teacher: Teachers): TeacherResponse {
    return {
        _id: teacher._id.toString(),
        nip: teacher.nip,
        nik: teacher.nik,
        name: teacher.name,
        jenis_kelamin: teacher.jenis_kelamin as TeacherResponse["jenis_kelamin"],
        no_hp: teacher.no_hp,
        alamat: teacher.alamat,
        userId: teacher.userId.toString(),
        classroomId: teacher.classroomId?.toString() ?? "",
    }
}

const toObjectId = (value?: string | null): ObjectId | null =>
    value && ObjectId.isValid(value) ? new ObjectId(value) : null;

export async function createTeacher(req: Request, res: Response) {
    const parsed = createTeacherSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            message: "Data tidak valid",
            details: parsed.error.flatten(),
        });
    }
    try {
        const {nip, nik, name, jenis_kelamin, no_hp, alamat, userId, classroomId} = parsed.data;
        const existingNip = await teachersRepository.findByNip(nip);
        const existingNik = await teachersRepository.findByNik(nik);
        if (existingNip) {
            return res.status(409).json({message : "NIP telah terdaftar"})
        }
        if (existingNik) {
            return res.status(409).json({message : "NIK telah terdaftar"})
        }
        const teacher = new Teachers(
            new ObjectId(),
            nip,
            nik,
            name,
            jenis_kelamin,
            no_hp,
            alamat,
            new ObjectId(userId),
            toObjectId(classroomId),
        );
        await teachersRepository.create(teacher);
        res.status(201).json({
            message: "Teacher created successfully",
            teacherId: teacher._id
        });
    } catch (error) {
        const mongoError = error as { code?: number; keyPattern?: Record<string, number> };
        if (mongoError?.code === 11000) {
            if (mongoError.keyPattern?.nip) {
                return res.status(409).json({ message: "NIP sudah terdaftar" });
            }
            if (mongoError.keyPattern?.nik) {
                return res.status(409).json({ message: "NIK sudah terdaftar" });
            }
            return res.status(409).json({ message: "NIP atau NIK sudah terdaftar" });
        }
        res.status(500).json({ message: "Error creating teacher" });
    }
}

export async function getAllTeachers(req: Request, res: Response) {
    try {
        const teachers = await teachersRepository.findAll();
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ message: "Error fetching teachers" });
    }
}

export async function updateTeacher(req: Request, res: Response) {
    const {id} = req.params;
        if(!id || Array.isArray(id)) {
            return res.status(400).json({
                message: "Invalid ID"
            })
        }
    const parsed = updateTeacherSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            message: "Data tidak valid",
            details: parsed.error.flatten(),
        })
    }
    try {
        const { nip,nik,classroomId, ...rest } = parsed.data;
        if (nip !== undefined) {
            const existingNip = await teachersRepository.findByNip(nip, id);
            if (existingNip) {
                return res.status(409).json({ message: "NIP sudah terdaftar" });
            }
        }

        if (nik !== undefined) {
            const existingNik = await teachersRepository.findByNik(nik, id);
            if (existingNik) {
                return res.status(409).json({ message: "NIK sudah terdaftar" });
            }
        }
        const payload: Partial<Teachers> = {
            ...rest,
            ...(nip !== undefined ? { nip } : {}),
            ...(nik !== undefined ? { nik } : {}),
            ...(classroomId !== undefined ? { classroomId: toObjectId(classroomId) ?? undefined } : {}),
        };
        const result = await teachersRepository.update(id, payload);
        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Teacher not found"
            });
        }
        res.json({
            message: "Teacher updated successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Error updating teacher" });
    }
}

export async function deleteTeacher(req: Request, res: Response) {
    try {
        const {id} = req.params;
        if(!id || Array.isArray(id)) {
            return res.status(400).json({
                message: "Invalid ID"
            })
        }
        const result = await teachersRepository.delete(id);
        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Teacher not found"
            });
        }
        res.json({
            message: "Teacher deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Error deleting teacher" });
    }
}