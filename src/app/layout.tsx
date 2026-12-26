import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Portfolio.",
  description: "Portofolio personal bertema Liquid Glass.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${jakarta.className} min-h-screen liquid-bg text-[#0A1F44] dark:text-white antialiased selection:bg-[#0066FF]/20`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
