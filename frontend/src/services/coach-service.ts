import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Coach, CoachPayload } from "@/types/domain";

export interface CoachQuery {
  name?: string;
  status?: string;
  page?: number;
  size?: number;
}

export const coachService = {
  page(query: CoachQuery): Promise<PageResult<Coach>> {
    return http.get<PageResult<Coach>>("/coaches", { query });
  },
  all(): Promise<Coach[]> {
    return http
      .get<PageResult<Coach>>("/coaches", { query: { page: 1, size: 500 } })
      .then((res) => res.list);
  },
  create(payload: CoachPayload): Promise<Coach> {
    return http.post<Coach>("/coaches", payload);
  },
  update(id: number, payload: CoachPayload): Promise<Coach> {
    return http.put<Coach>(`/coaches/${id}`, payload);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/coaches/${id}`);
  },
};
