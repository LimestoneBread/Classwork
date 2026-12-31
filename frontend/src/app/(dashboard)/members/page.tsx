import type { Metadata } from "next";
import { ModuleStub } from "@/components/modules/module-stub";

export const metadata: Metadata = {
  title: "会员管理",
};

export default function MembersPage() {
  return <ModuleStub title="会员管理" description="会员档案、状态与到期管理" />;
}
