import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** 通用数据表格基础组件 */
export function Table({ children, className, ...rest }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full min-w-[760px] border-collapse text-left text-sm", className)} {...rest}>
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="border-b border-slate-200 bg-slate-50/70">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-slate-100">{children}</tbody>;
}

export function Tr({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cn("transition-colors hover:bg-slate-50/60", className)}>{children}</tr>;
}

export function Th({ children, className, ...rest }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={cn("whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-500", className)} {...rest}>
      {children}
    </th>
  );
}

export function Td({ children, className, ...rest }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("whitespace-nowrap px-4 py-3 align-middle text-slate-700", className)} {...rest}>
      {children}
    </td>
  );
}

interface TableMessageProps {
  colSpan: number;
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyText?: string;
}

/** 表格加载 / 错误 / 空数据占位行 */
export function TableMessage({ colSpan, loading, error, empty, emptyText = "暂无数据" }: TableMessageProps) {
  if (loading) {
    return (
      <tr>
        <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-slate-400">
          正在加载数据…
        </td>
      </tr>
    );
  }
  if (error) {
    return (
      <tr>
        <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-rose-600">
          {error}
        </td>
      </tr>
    );
  }
  if (empty) {
    return (
      <tr>
        <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-slate-400">
          {emptyText}
        </td>
      </tr>
    );
  }
  return null;
}
