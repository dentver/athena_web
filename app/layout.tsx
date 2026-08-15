import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Вердикт Афины",
  description:
    "Афина: консенсус шести аналитиков и рецензия адвоката дьявола по BTCUSDT / Athena: six-analyst consensus and a devil's advocate review for BTCUSDT",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
