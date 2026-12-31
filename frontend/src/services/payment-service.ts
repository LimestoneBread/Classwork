import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Payment, PaymentCreatePayload } from "@/types/domain";

export interface PaymentQuery {
  memberId?: number;
  cardId?: number;
  page?: number;
  size?: number;
}

export const paymentService = {
  page(query: PaymentQuery): Promise<PageResult<Payment>> {
    return http.get<PageResult<Payment>>("/payments", { query });
  },
  create(payload: PaymentCreatePayload): Promise<Payment> {
    return http.post<Payment>("/payments", payload);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/payments/${id}`);
  },
};
