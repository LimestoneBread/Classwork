import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Booking, BookingCreatePayload, BookingStatus } from "@/types/domain";

export interface BookingQuery {
  memberId?: number;
  scheduleId?: number;
  status?: string;
  page?: number;
  size?: number;
}

export const bookingService = {
  page(query: BookingQuery): Promise<PageResult<Booking>> {
    return http.get<PageResult<Booking>>("/bookings", { query });
  },
  create(payload: BookingCreatePayload): Promise<Booking> {
    return http.post<Booking>("/bookings", payload);
  },
  updateStatus(id: number, status: BookingStatus): Promise<Booking> {
    return http.put<Booking>(`/bookings/${id}`, { status });
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/bookings/${id}`);
  },
};
