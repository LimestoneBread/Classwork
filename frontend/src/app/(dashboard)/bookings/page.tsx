import type { Metadata } from "next";
import { BookingsView } from "@/components/modules/bookings-view";

export const metadata: Metadata = {
  title: "课程预约",
};

export default function BookingsPage() {
  return <BookingsView />;
}
