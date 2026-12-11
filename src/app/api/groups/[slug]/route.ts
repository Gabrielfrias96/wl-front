import { NextResponse } from "next/server";
import { query } from "@/lib/db";

interface GroupRow {
  id: string;
  slug: string;
  name: string;
  budget_note: string | null;
  created_at: string;
}

interface ParticipantRow {
  id: string;
  name: string;
  created_at: string;
}

interface ItemRow {
  id: string;
  participant_id: string;
  title: string;
  url: string;
  price: string | null;
  note: string | null;
  image_url: string | null;
  reserved: boolean;
  created_at: string;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();

    const groupRes = await query<GroupRow>(
      `SELECT id, slug, name, budget_note, created_at FROM groups WHERE slug = $1`,
      [slug]
    );
    const group = groupRes.rows[0];
    if (!group) {
      return NextResponse.json({ error: "Grupo no encontrado." }, { status: 404 });
    }

    const participantsRes = await query<ParticipantRow>(
      `SELECT id, name, created_at
       FROM participants
       WHERE group_id = $1
       ORDER BY lower(name) ASC`,
      [group.id]
    );

    const participantIds = participantsRes.rows.map((p) => p.id);
    let items: ItemRow[] = [];

    if (participantIds.length > 0) {
      const itemsRes = await query<ItemRow>(
        `SELECT id, participant_id, title, url, price, note, image_url, reserved, created_at
         FROM wishlist_items
         WHERE participant_id = ANY($1::uuid[])
         ORDER BY created_at DESC`,
        [participantIds]
      );
      items = itemsRes.rows;
    }

    const byParticipant = new Map<string, ItemRow[]>();
    for (const item of items) {
      const list = byParticipant.get(item.participant_id) ?? [];
      list.push(item);
      byParticipant.set(item.participant_id, list);
    }

    const participants = participantsRes.rows
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .map((p) => ({
        ...p,
        items: byParticipant.get(p.id) ?? [],
      }));

    return NextResponse.json({ group, participants });
  } catch (error) {
    console.error("GET /api/groups/[slug] error:", error);
    return NextResponse.json(
      { error: "No pudimos cargar el grupo." },
      { status: 500 }
    );
  }
}
