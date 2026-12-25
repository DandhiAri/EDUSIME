import type { CreateSchoolYearInput, SchoolYear, UpdateSchoolYearInput } from "@shareit/shared";
import { http } from "./http";

export const getSchoolYears = async () => {
  const res = await http.get<{ data: SchoolYear[] } | SchoolYear[]>("/schoolYears");
  return Array.isArray(res) ? res : res.data;
};

export const getSchoolYear = async (id: string) =>
  (await http.get<{ data: SchoolYear }>(`/schoolYears/${id}`)).data;

export const createSchoolYear = async (data: CreateSchoolYearInput) =>
  (await http.post<{ data: SchoolYear }>("/schoolYears/create", data)).data;

export const updateSchoolYear = async (id: string, data: UpdateSchoolYearInput) =>
  await http.patch<{ data?: SchoolYear }>(`/schoolYears/${id}`, data);

export const deleteSchoolYear = async (id: string) =>
  await http.delete(`/schoolYears/${id}`);
