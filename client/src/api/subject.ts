import type { CreateSubjectInput,Subject,UpdateSubjectInput } from "@shareit/shared";
import { http } from "./http";

export const getSubjects = async() => (await http.get<{data: Subject[]}>("/subjects")).data;
export const createSubject = async(data: CreateSubjectInput) => await http.post<{subjectId: string}>("/subjects/create",data);
export const updateSubject = async(id: string, data: UpdateSubjectInput) => await http.patch(`/subjects/${id}`,data);
export const deleteSubject = async(id: string) => await http.delete(`/subjects/${id}`);