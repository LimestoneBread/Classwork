import type { Metadata } from "next";
import { ModuleStub } from "@/components/modules/module-stub";

export const metadata: Metadata = {
  title: "会员卡类型",
};

export default function PlansPage() {
  return <ModuleStub title="会员卡类型" description="月卡 / 季卡 / 年卡 / 次卡等套餐定义" />;
}
