import type { Metadata } from "next";
import { ModuleStub } from "@/components/modules/module-stub";

export const metadata: Metadata = {
  title: "教练管理",
};

export default function CoachesPage() {
  return <ModuleStub title="教练管理" description="教练档案与在职状态" />;
}
