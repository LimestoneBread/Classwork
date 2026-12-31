import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Checkin, CheckinCreatePayload } from "@/types/domain";

export interface CheckinQuery {
  memberId?: number;
  cardId?: number;
  page?: number;
  size?: number;
}

export const checkinService = {
  page(query: CheckinQuery): Promise<PageResult<Checkin>> {
    return http.get<PageResult<Checkin>>("/checkins", { query });
  },
  create(payload: CheckinCreatePayload): Promise<Checkin> {
    return http.post<Checkin>("/checkins", payload);
  },
  checkout(id: number): Promise<Checkin> {
    return http.put<Checkin>(`/checkins/${id}/checkout`);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/checkins/${id}`);
  },
};
