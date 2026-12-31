import type { Metadata } from "next";
import { SchedulesView } from "@/components/modules/schedules-view";

export const metadata: Metadata = {
  title: "排期管理",
};

export default function SchedulesPage() {
  return <SchedulesView />;
}
