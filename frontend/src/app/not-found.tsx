import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f6f5] px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-slate-950 text-emerald-400 shadow-lg shadow-slate-950/15">
        <Compass className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-6 text-sm font-semibold tracking-widest text-emerald-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">页面不存在</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        你访问的页面可能已被移动或删除，请检查地址是否正确，或返回工作台继续操作。
      </p>
      <Link href="/dashboard" className={buttonStyles("primary", "md", "mt-6")}>
        返回仪表盘
      </Link>
    </div>
  );
}
