import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { makeGroupSlug } from "@/lib/slug";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const budgetNote = String(body?.budgetNote ?? "").trim() || null;

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "El nombre del grupo debe tener entre 2 y 80 caracteres." },
        { status: 400 }
      );
    }

    const slug = makeGroupSlug(name);
    const { rows } = await query<{
      id: string;
      slug: string;
      name: string;
      budget_note: string | null;
      created_at: string;
    }>(
      `INSERT INTO groups (slug, name, budget_note)
       VALUES ($1, $2, $3)
       RETURNING id, slug, name, budget_note, created_at`,
      [slug, name, budgetNote]
    );

    return NextResponse.json({ group: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("POST /api/groups error:", error);
    return NextResponse.json(
      { error: "No pudimos crear el grupo navideño." },
      { status: 500 }
    );
  }
}
