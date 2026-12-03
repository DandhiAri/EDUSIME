import type { CreateClassroomInput,Classroom,UpdateClassroomInput } from "@shareit/shared";
import { http } from "./http";

export const getClassrooms = async() => (await http.get<{data : Classroom}>("/classrooms")).data;
export const getClassroom = async(id: string) => (await http.get<{data : Classroom}>(`/classrooms/${id}`)).data;
export const createClassroom = async(data: CreateClassroomInput) => (await http.post<{data: Classroom}>("/classrooms/create", data)).data;
export const updateClassroom = async(id: string, data: UpdateClassroomInput) => await http.patch(`/classrooms/${id}`,data);
export const deleteClassroom = async(id: string) => await http.delete(`/classrooms/${id}`);