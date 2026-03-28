import type { Metadata } from "next";
import "./globals.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinLens - Next-Gen Corporate Credit Appraisal",
  description: "AI-powered Credit Decisioning Engine bridging the intelligence gap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased">
      <body className="flex flex-col min-h-screen bg-biz-bg">
        {children}
      </body>
    </html>
  );
}
