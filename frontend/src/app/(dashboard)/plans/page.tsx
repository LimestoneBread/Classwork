import type { Metadata } from "next";
import { PlansView } from "@/components/modules/plans-view";

export const metadata: Metadata = {
  title: "会员卡类型",
};

export default function PlansPage() {
  return <PlansView />;
}
