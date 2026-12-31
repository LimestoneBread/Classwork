"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

interface PaginationProps {
  page: number;
  size: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, size, total, onChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(size, 1)));
  const btnClass =
    "inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500">
      <span>
        共 {total} 条记录 · 第 {Math.min(page, totalPages)} / {totalPages} 页
      </span>
      <div className="flex items-center gap-1.5">
        <button type="button" className={cn(btnClass)} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          上一页
        </button>
        <button
          type="button"
          className={cn(btnClass)}
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          下一页
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
