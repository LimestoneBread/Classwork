import type { Metadata } from "next";
import { MembersView } from "@/components/modules/members-view";

export const metadata: Metadata = {
  title: "会员管理",
};

export default function MembersPage() {
  return <MembersView />;
}
