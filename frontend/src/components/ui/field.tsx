import type { ReactNode } from "react";
import { labelClass } from "@/components/ui/form";
import { cn } from "@/lib/cn";

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}

/** 弹窗表单字段容器：标签 + 控件 + 可选说明 */
export function Field({ label, htmlFor, required = false, hint, className, children }: FieldProps) {
  return (
    <div className={cn(className)}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
