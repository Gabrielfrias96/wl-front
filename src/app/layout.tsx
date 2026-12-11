import type { Metadata, Viewport } from "next";
import "./globals.css";

const appUrl = process.env.AMPLIFY_APP_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#091e14",
};

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Wishlist Navideña — Compartí tu lista de regalos",
    template: "%s | Wishlist Navideña",
  },
  description:
    "Creá un grupo navideño, compartí el link por WhatsApp y cargá tus deseos con links directos de Mercado Libre, Amazon y cualquier tienda.",
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Wishlist Navideña",
    title: "Wishlist Navideña — Compartí tu lista de regalos",
    description:
      "Creá un grupo navideño, compartí el link y dejá que cada uno cargue su lista de regalos.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Wishlist Navideña",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wishlist Navideña — Compartí tu lista de regalos",
    description:
      "Creá un grupo navideño, compartí el link y dejá que cada uno cargue su lista de regalos.",
    images: ["/og-image.png"],
  },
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
