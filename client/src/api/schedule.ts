import type {
  CreateScheduleInput,
  Schedule,
  UpdateScheduleInput,
} from "@shareit/shared";
import { http } from "./http";

export const getSchedules = async () =>
  (await http.get<{ data: Schedule[] }>("/schedules")).data;

export const getSchedule = async (id: string) =>
  (await http.get<{ data: Schedule }>(`/schedules/${id}`)).data;

export const createSchedule = async (data: CreateScheduleInput) =>
  (await http.post<{ data: Schedule }>("/schedules/create", data)).data;

export const updateSchedule = async (id: string, data: UpdateScheduleInput) =>
  http.patch<{ message: string }>(`/schedules/${id}`, data);

export const deleteSchedule = async (id: string) =>
  http.delete<{ message: string }>(`/schedules/${id}`);
