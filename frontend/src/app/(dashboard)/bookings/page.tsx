import type { Metadata } from "next";
import { ModuleStub } from "@/components/modules/module-stub";

export const metadata: Metadata = {
  title: "课程预约",
};

export default function BookingsPage() {
  return <ModuleStub title="课程预约" description="会员约课与核销记录（多对多关联表）" />;
}
