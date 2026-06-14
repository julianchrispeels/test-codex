import type { Metadata } from "next";
import "./globals.css";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Josefitness";

export const metadata: Metadata = {
  title: `${siteName} — Planes de entrenamiento`,
  description: `Planes de entrenamiento personalizados de ${siteName}.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
