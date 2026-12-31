import type { Metadata } from "next";
import { ModuleStub } from "@/components/modules/module-stub";

export const metadata: Metadata = {
  title: "签到记录",
};

export default function CheckinsPage() {
  return <ModuleStub title="签到记录" description="入场签到与核销流水" />;
}
