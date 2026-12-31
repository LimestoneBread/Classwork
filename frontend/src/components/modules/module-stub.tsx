import { Construction } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

/**
 * 模块占位视图：仅表示该路由已就位、等待业务开发。
 * 实际开发时：新建 src/services/<模块>-service.ts 与 src/components/<模块>/ 视图，再把对应 page.tsx 替换掉。
 */
export function ModuleStub({ title, description }: { title: string; description: string }) {
  return (
    <div className="animate-fade-up">
      <PageHeader
        title={title}
        description={description}
        badge={
          <Badge tone="warning" dot>
            待开发
          </Badge>
        }
      />

      <Card className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Construction className="size-6" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-slate-800">「{title}」模块等待接入</p>
        <p className="max-w-md text-sm leading-relaxed text-slate-500">
          本页为框架预留的路由占位。按约定新增 service 与视图组件，并将本页替换为真实页面即可。
        </p>
      </Card>
    </div>
  );
}
