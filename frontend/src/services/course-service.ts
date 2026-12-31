import { http } from "@/lib/http";
import type { PageResult } from "@/types/api";
import type { Course, CoursePayload } from "@/types/domain";

export interface CourseQuery {
  name?: string;
  type?: string;
  page?: number;
  size?: number;
}

export const courseService = {
  page(query: CourseQuery): Promise<PageResult<Course>> {
    return http.get<PageResult<Course>>("/courses", { query });
  },
  all(): Promise<Course[]> {
    return http
      .get<PageResult<Course>>("/courses", { query: { page: 1, size: 500 } })
      .then((res) => res.list);
  },
  create(payload: CoursePayload): Promise<Course> {
    return http.post<Course>("/courses", payload);
  },
  update(id: number, payload: CoursePayload): Promise<Course> {
    return http.put<Course>(`/courses/${id}`, payload);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/courses/${id}`);
  },
};
