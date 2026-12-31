import type { Metadata } from "next";
import { PaymentsView } from "@/components/modules/payments-view";

export const metadata: Metadata = {
  title: "支付记录",
};

export default function PaymentsPage() {
  return <PaymentsView />;
}
