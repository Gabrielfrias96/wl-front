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
        },
        twitter: {
          card: "summary_large_image",
          title: `${group.name} — Wishlist Navideña`,
          description,
        },
      };
    }
  } catch {
    // Si falla la consulta en build/metadata, cae al fallback por defecto.
  }

  return {
    title: "Grupo navideño",
    description: "Entrá para ver las wishlists del grupo o cargar la tuya.",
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
