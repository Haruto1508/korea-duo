import type { Metadata } from "next";
import { Nunito, Noto_Sans_KR } from "next/font/google";
import { FeedbackProvider } from "@/components/FeedbackProvider";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

const notoKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-noto-kr",
});

export const metadata: Metadata = {
  title: "HanjaDuo - Học Speaking Tiếng Hàn",
  description: "Website học nói tiếng Hàn theo phong cách Duolingo với AI tạo hội thoại, chấm phát âm và Quiz từ vựng.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${nunito.variable} ${notoKr.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-white text-[#3c3c3c] antialiased" suppressHydrationWarning>
        <FeedbackProvider>{children}</FeedbackProvider>
      </body>
    </html>
  );
}
