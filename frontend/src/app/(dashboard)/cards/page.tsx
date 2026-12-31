import type { Metadata } from "next";
import { CardsView } from "@/components/modules/cards-view";

export const metadata: Metadata = {
  title: "会员卡",
};

export default function CardsPage() {
  return <CardsView />;
}
