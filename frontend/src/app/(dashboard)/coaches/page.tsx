import type { Metadata } from "next";
import { CoachesView } from "@/components/modules/coaches-view";

export const metadata: Metadata = {
  title: "教练管理",
};

export default function CoachesPage() {
  return <CoachesView />;
}
