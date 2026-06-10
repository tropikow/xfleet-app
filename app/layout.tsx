import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "xFleet — Control operativo de tu flota",
  description:
    "Software de logística operativa para dueños y operadores de flotas. " +
    "Registra vehículos, contratos, conductores y clientes, y controla quién " +
    "accede a tu información.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="h-full">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
