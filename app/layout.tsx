import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "そらみる｜やさしい週間天気",
  description: "今日から1週間の天気が、大きな文字ですぐ分かる天気アプリ。",
  icons: {
    icon: "/weather-icon.svg",
    shortcut: "/weather-icon.svg",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "そらみる",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
