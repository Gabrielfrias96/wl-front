import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { normalizeUrl } from "@/lib/slug";
import { fetchProductImage } from "@/lib/ogPreview";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await request.json();

    const personName = String(body?.personName ?? "").trim();
    const title = String(body?.title ?? "").trim();
    const rawUrl = String(body?.url ?? "").trim();
    const url = rawUrl ? normalizeUrl(rawUrl) : "";
    const price = String(body?.price ?? "").trim() || null;
    const note = String(body?.note ?? "").trim() || null;

    if (personName.length < 2 || personName.length > 60) {
      return NextResponse.json(
        { error: "Ingresá tu nombre (entre 2 y 60 caracteres)." },
        { status: 400 }
      );
    }
    if (title.length < 2 || title.length > 120) {
      return NextResponse.json(
        { error: "Ingresá el nombre del regalo (entre 2 y 120 caracteres)." },
        { status: 400 }
      );
    }
    if (rawUrl && !url) {
      return NextResponse.json(
        { error: "El link no parece válido (ej: https://...)." },
        { status: 400 }
      );
    }

    const groupRes = await query<{ id: string }>(
      `SELECT id FROM groups WHERE slug = $1`,
      [slug]
    );
    const group = groupRes.rows[0];
    if (!group) {
      return NextResponse.json({ error: "Grupo no encontrado." }, { status: 404 });
    }

    let participantRes = await query<{ id: string; name: string }>(
      `SELECT id, name FROM participants WHERE group_id = $1 AND lower(name) = lower($2)`,
      [group.id, personName]
    );

    if (participantRes.rows.length === 0) {
      participantRes = await query<{ id: string; name: string }>(
        `INSERT INTO participants (group_id, name) VALUES ($1, $2) RETURNING id, name`,
        [group.id, personName]
      );
    }

    const participant = participantRes.rows[0];
    const imageUrl = url ? await fetchProductImage(url) : null;

    const itemRes = await query<{
      id: string;
      participant_id: string;
      title: string;
      url: string;
      price: string | null;
      note: string | null;
      image_url: string | null;
      reserved: boolean;
      created_at: string;
    }>(
      `INSERT INTO wishlist_items (participant_id, title, url, price, note, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, participant_id, title, url, price, note, image_url, reserved, created_at`,
      [participant.id, title, url, price, note, imageUrl]
    );

    return NextResponse.json(
      { participant, item: itemRes.rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/groups/[slug]/items error:", error);
    return NextResponse.json(
      { error: "No pudimos agregar el deseo a la lista." },
      { status: 500 }
    );
  }
}
