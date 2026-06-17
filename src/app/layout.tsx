import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ledger Dashboard | 个人记账看板",
    template: "%s | Ledger Dashboard",
  },
  description: "一个可部署到 Vercel 的个人记账应用，支持交易 CRUD、统计卡片、筛选和图表分析。",
  keywords: ["记账", "个人财务", "Next.js", "Prisma", "PostgreSQL", "Vercel"],
  applicationName: "Ledger Dashboard",
  authors: [{ name: "OpenAI Codex" }],
  creator: "OpenAI Codex",
  publisher: "OpenAI Codex",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Ledger Dashboard | 个人记账看板",
    description: "支持交易记录、统计卡片、分类支出图和收支趋势图的个人记账应用。",
    siteName: "Ledger Dashboard",
    locale: "zh_CN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ledger Dashboard | 个人记账看板",
    description: "支持交易记录、统计卡片、分类支出图和收支趋势图的个人记账应用。",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
