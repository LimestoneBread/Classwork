import type { Metadata } from "next";
import { ModuleStub } from "@/components/modules/module-stub";

export const metadata: Metadata = {
  title: "课程管理",
};

export default function CoursesPage() {
  return <ModuleStub title="课程管理" description="团课排期、容量与场地" />;
}
