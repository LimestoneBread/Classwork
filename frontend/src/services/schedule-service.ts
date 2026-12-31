import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Schedule, SchedulePayload } from "@/types/domain";

export interface ScheduleQuery {
  courseId?: number;
  coachId?: number;
  page?: number;
  size?: number;
}

export const scheduleService = {
  page(query: ScheduleQuery): Promise<PageResult<Schedule>> {
    return http.get<PageResult<Schedule>>("/schedules", { query });
  },
  all(): Promise<Schedule[]> {
    return http
      .get<PageResult<Schedule>>("/schedules", { query: { page: 1, size: 500 } })
      .then((res) => res.list);
  },
  create(payload: SchedulePayload): Promise<Schedule> {
    return http.post<Schedule>("/schedules", payload);
  },
  update(id: number, payload: SchedulePayload): Promise<Schedule> {
    return http.put<Schedule>(`/schedules/${id}`, payload);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/schedules/${id}`);
  },
};
