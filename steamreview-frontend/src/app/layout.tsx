import type { Metadata } from "next";
import "./globals.css";
import ClearSearchText from "./(home)/ClearSearchText";

export const metadata: Metadata = {
  title: "Steam Scope",
  description: "스팀 게임 리뷰 AI 요약 서비스",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ko">
        <body className="bg-[#B0C4DE] min-h-screen" suppressHydrationWarning>
          <ClearSearchText/>
          {children}
        </body>
        </html>
    );
}