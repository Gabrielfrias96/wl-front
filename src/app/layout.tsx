import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wishlist Navideña — Compartí tu lista de regalos",
  description:
    "Creá un grupo navideño, compartí el link y cargá tus deseos con links de productos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <div className="snow" aria-hidden="true" />
        <main className="page-wrap">{children}</main>
      </body>
    </html>
  );
}
