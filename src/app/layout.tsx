import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agenda Consejo de la Magistratura",
  description:
    "Sitio no oficial que organiza por semana los órdenes del día y los videos del Consejo de la Magistratura de la Nación.",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
