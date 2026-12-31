import type { Metadata } from "next";
import { CheckinsView } from "@/components/modules/checkins-view";

export const metadata: Metadata = {
  title: "签到记录",
};

export default function CheckinsPage() {
  return <CheckinsView />;
}
