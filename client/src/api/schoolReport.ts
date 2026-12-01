import type { CreateSchoolReportInput,SchoolReport,UpdateSchoolReportInput } from "@shareit/shared";
import { http } from "./http";

export const getSchoolReports = async() => (await http.get<{data: SchoolReport}>("/schoolReports")).data;
export const getSchoolReport = async(id: string) => (await http.get<{id: string, data: SchoolReport}>(`/schoolReports/${id}`)).data;

export const createSchoolReport = async(data: CreateSchoolReportInput) => (await http.post<{data: SchoolReport}>("/schoolReports/create",data)).data;
export const updateSchoolReport = async(id: string, data: UpdateSchoolReportInput) => (await http.patch(`/schoolReports/${id}`,data));
export const deleteSchoolReport = async(id: string) => await http.delete(`/schoolReports/${id}`);