import type { Metadata } from "next";
import { CoursesView } from "@/components/modules/courses-view";

export const metadata: Metadata = {
  title: "课程管理",
};

export default function CoursesPage() {
  return <CoursesView />;
}
