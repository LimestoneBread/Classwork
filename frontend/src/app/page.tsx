import { redirect } from "next/navigation";

/** 访问根路径时进入仪表盘；未登录会被 AppShell 的登录守卫重定向到 /login */
export default function HomePage() {
  redirect("/dashboard");
}
