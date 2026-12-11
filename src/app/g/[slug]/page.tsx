import type { Metadata } from "next";
import GroupWishlistClient from "@/components/GroupWishlistClient";
import { query } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const { rows } = await query<{ name: string; budget_note: string | null }>(
      `SELECT name, budget_note FROM groups WHERE slug = $1`,
      [slug]
    );
    const group = rows[0];
    if (group) {
      const description = group.budget_note
        ? `${group.budget_note} · Entrá para ver las wishlists del grupo o cargar la tuya.`
        : "Entrá para ver las wishlists del grupo navideño o cargar tus regalos con links.";

      return {
        title: group.name,
        description,
        openGraph: {
          title: `${group.name} — Wishlist Navideña`,
          description,
          type: "website",
          locale: "es_AR",
          images: [
            {
              url: "/og-image.png",
              width: 1200,
              height: 630,
              alt: `${group.name} — Wishlist Navideña`,
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: `${group.name} — Wishlist Navideña`,
          description,
          images: ["/og-image.png"],
        },
      };
    }
  } catch {
    // Si falla la consulta en build/metadata, cae al fallback por defecto.
  }

  return {
    title: "Grupo navideño",
    description: "Entrá para ver las wishlists del grupo o cargar la tuya.",
    openGraph: {
      title: "Grupo navideño — Wishlist Navideña",
      description: "Entrá para ver las wishlists del grupo o cargar la tuya.",
      type: "website",
      locale: "es_AR",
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
      title: "Grupo navideño — Wishlist Navideña",
      description: "Entrá para ver las wishlists del grupo o cargar la tuya.",
      images: ["/og-image.png"],
    },
  };
}

export default async function GroupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <GroupWishlistClient slug={slug} />;
}
