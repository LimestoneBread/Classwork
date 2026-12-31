import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Plan, PlanPayload } from "@/types/domain";

export interface PlanQuery {
  name?: string;
  status?: string;
  page?: number;
  size?: number;
}

export const planService = {
  page(query: PlanQuery): Promise<PageResult<Plan>> {
    return http.get<PageResult<Plan>>("/plans", { query });
  },
  all(): Promise<Plan[]> {
    return http
      .get<PageResult<Plan>>("/plans", { query: { page: 1, size: 500 } })
      .then((res) => res.list);
  },
  create(payload: PlanPayload): Promise<Plan> {
    return http.post<Plan>("/plans", payload);
  },
  update(id: number, payload: PlanPayload): Promise<Plan> {
    return http.put<Plan>(`/plans/${id}`, payload);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/plans/${id}`);
  },
};
