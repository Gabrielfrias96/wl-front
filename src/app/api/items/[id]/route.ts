import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const reserved = Boolean(body?.reserved);

    const { rows } = await query<{ id: string; reserved: boolean }>(
      `UPDATE wishlist_items SET reserved = $1 WHERE id = $2 RETURNING id, reserved`,
      [reserved, id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Regalo no encontrado." }, { status: 404 });
    }

    return NextResponse.json({ item: rows[0] });
  } catch (error) {
    console.error("PATCH /api/items/[id] error:", error);
    return NextResponse.json(
      { error: "No pudimos actualizar el estado del regalo." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { rowCount } = await query(`DELETE FROM wishlist_items WHERE id = $1`, [
      id,
    ]);
    if (!rowCount) {
      return NextResponse.json({ error: "Regalo no encontrado." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/items/[id] error:", error);
    return NextResponse.json(
      { error: "No pudimos eliminar el regalo." },
      { status: 500 }
    );
  }
}
