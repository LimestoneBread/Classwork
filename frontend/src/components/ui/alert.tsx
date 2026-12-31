import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "danger" | "success" | "info" | "warning";

const TONE_CLASSES: Record<Tone, string> = {
  danger: "border-rose-200 bg-rose-50 text-rose-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  info: "border-sky-200 bg-sky-50 text-sky-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
};

export function Alert({
  tone = "danger",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="alert" className={cn("rounded-xl border px-3.5 py-2.5 text-sm", TONE_CLASSES[tone], className)}>
      {children}
    </div>
  );
}
