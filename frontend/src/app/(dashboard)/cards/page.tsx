import type { Metadata } from "next";
import { ModuleStub } from "@/components/modules/module-stub";

export const metadata: Metadata = {
  title: "会员卡",
};

export default function CardsPage() {
  return <ModuleStub title="会员卡" description="发卡、续费与有效期记录" />;
}
