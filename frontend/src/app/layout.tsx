import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "GymPro 健身房会员管理系统",
    template: "%s · GymPro",
  },
  description:
    "基于 Spring Boot + Next.js 的健身房会员管理系统：会员档案、会员卡、课程预约与签到管理。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full" data-scroll-behavior="smooth">
      <body className="min-h-full font-sans antialiased">{children}</body>
    </html>
  );
}
