import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Member, MemberPayload } from "@/types/domain";

export interface MemberQuery {
  name?: string;
  status?: string;
  page?: number;
  size?: number;
}

export const memberService = {
  page(query: MemberQuery): Promise<PageResult<Member>> {
    return http.get<PageResult<Member>>("/members", { query });
  },
  all(): Promise<Member[]> {
    return http
      .get<PageResult<Member>>("/members", { query: { page: 1, size: 500 } })
      .then((res) => res.list);
  },
  create(payload: MemberPayload): Promise<Member> {
    return http.post<Member>("/members", payload);
  },
  update(id: number, payload: MemberPayload): Promise<Member> {
    return http.put<Member>(`/members/${id}`, payload);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/members/${id}`);
  },
};
