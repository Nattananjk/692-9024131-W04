import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { Tag } from "@/types/tags";
import { ResultSetHeader } from "mysql2";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const [rows] = await pool.query<Tag[]>("SELECT * FROM tags WHERE id = ?", [id]);

    if (rows.length === 0) {
      return NextResponse.json({ message: "Tag not found" }, { status: 404 });
    }

    return NextResponse.json(rows[0], { status: 200 });
  } catch (error) {
    console.error("GET /api/tags/[id] error:", error);
    return NextResponse.json({ message: "Failed to fetch tag" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { tag_name } = body;

    if (!tag_name || typeof tag_name !== "string" || tag_name.trim() === "") {
      return NextResponse.json({ message: "tag_name is required" }, { status: 400 });
    }

    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE tags SET tag_name = ? WHERE id = ?",
      [tag_name.trim(), id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "Tag not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Tag updated successfully", id: Number(id), tag_name: tag_name.trim() },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/tags/[id] error:", error);
    return NextResponse.json({ message: "Failed to update tag" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const [result] = await pool.query<ResultSetHeader>("DELETE FROM tags WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "Tag not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Tag deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/tags/[id] error:", error);
    return NextResponse.json({ message: "Failed to delete tag" }, { status: 500 });
  }
}