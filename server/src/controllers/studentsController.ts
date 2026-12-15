import { ObjectId } from "mongodb";
import { Request, Response } from "express";
import { studentsRepository } from "../repositories/students.repository";
import Students from "../models/students";
import { createStudentSchema, updateStudentSchema } from "@shareit/shared"
import type { Student as StudentResponse } from "@shareit/shared"

function toStudentResponse(student: Students): StudentResponse {
    return {
        _id: student._id.toString(),
        nis: student.nis,
        nisn: student.nisn,
        name: student.name,
        jenis_kelamin: student.jenis_kelamin as StudentResponse["jenis_kelamin"],
        tanggal_lahir: student.tanggal_lahir,
        tempat_lahir: student.tempat_lahir,
        agama: student.agama,
        no_hp: student.no_hp,
        alamat: student.alamat,
        userId: student.userId.toString(),
        classroomId: student.classroomId.toString(),
        createdAt: student.createdAt,
        updatedAt: student.updatedAt,
    }
}

export async function createStudent(req: Request, res: Response) {
    const parsed = createStudentSchema.safeParse(req.body)
    if (!parsed.success) {
        return res.status(400).json({
            message: "Data tidak valid",
            details: parsed.error.flatten(),
        })
    }
    try {
        const {nis, nisn, name, jenis_kelamin, no_hp, tanggal_lahir, tempat_lahir, agama, alamat, userId, classroomId} = parsed.data;
        const student = new Students(
            new ObjectId(),
            nis,
            nisn,
            name,
            jenis_kelamin,
            tanggal_lahir,
            tempat_lahir,
            agama,
            no_hp,
            alamat,
            new ObjectId(userId),
            new ObjectId(classroomId)
        );
        const result = await studentsRepository.create(student);
        res.status(201).json({
            message: "Student created successfully",
            studentId: result.insertedId
        });
    } catch (error) {
        res.status(500).json({
            message: "Error creating student"
        });
    }
}

export async function getAllStudents(req: Request, res: Response) {
    try {
        const students = await studentsRepository.findAll();
        res.json(students.map(toStudentResponse));
    } catch (error) {
        res.status(500).json({
            message: "Error fetching students"
        });
    }
}

export async function updateStudent(req: Request, res: Response) {
    const {id} = req.params
    if(!id || Array.isArray(id)) {
        return res.status(400).json({
            message: "Invalid student ID"
        })
    }
    const parsed = updateStudentSchema.safeParse(req.body)
    if (!parsed.success) {
        return res.status(400).json({
            message: "Data tidak valid",
            details: parsed.error.flatten(),
        })
    }
    try {
        const { classroomId, userId, ...studentUpdates } = parsed.data;
        const result = await studentsRepository.update(id, {
            ...studentUpdates,
            ...(classroomId !== undefined ? { classroomId: new ObjectId(classroomId) } : {}),
            ...(userId !== undefined ? { userId: new ObjectId(userId) } : {}),
            updatedAt: new Date(),
        });
        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        res.json({
            message: "Student updated successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error updating student"
        });
    }
}

export async function deleteStudent(req: Request, res: Response) {
    try {
        const {id} = req.params
        if(!id || Array.isArray(id)) {
            return res.status(400).json({
                message: "Invalid student ID"
            })
        }
        const result = await studentsRepository.delete(id)
        res.json({
            message: "Student deleted successfully",
            student: result
        })

    } catch (error) {
        res.status(500).json({
            message: "Error deleting student"
        });
    }
}