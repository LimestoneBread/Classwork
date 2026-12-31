import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { MemberCard, MemberCardCreatePayload, MemberCardUpdatePayload } from "@/types/domain";

export interface CardQuery {
  cardNo?: string;
  status?: string;
  memberId?: number;
  page?: number;
  size?: number;
}

export const cardService = {
  page(query: CardQuery): Promise<PageResult<MemberCard>> {
    return http.get<PageResult<MemberCard>>("/cards", { query });
  },
  all(): Promise<MemberCard[]> {
    return http
      .get<PageResult<MemberCard>>("/cards", { query: { page: 1, size: 500 } })
      .then((res) => res.list);
  },
  create(payload: MemberCardCreatePayload): Promise<MemberCard> {
    return http.post<MemberCard>("/cards", payload);
  },
  update(id: number, payload: MemberCardUpdatePayload): Promise<MemberCard> {
    return http.put<MemberCard>(`/cards/${id}`, payload);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/cards/${id}`);
  },
};
