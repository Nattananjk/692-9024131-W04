import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { Tag } from "@/types/tags";
import { ResultSetHeader } from "mysql2";

export async function GET() {
  try {
    const [rows] = await pool.query<Tag[]>("SELECT * FROM tags ORDER BY id DESC");
    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error("GET /api/tags error:", error);
    return NextResponse.json({ message: "Failed to fetch tags" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tag_name } = body;

    if (!tag_name || typeof tag_name !== "string" || tag_name.trim() === "") {
      return NextResponse.json({ message: "tag_name is required" }, { status: 400 });
    }

    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO tags (tag_name) VALUES (?)",
      [tag_name.trim()]
    );

    return NextResponse.json(
      {
        message: "Tag created successfully",
        id: result.insertId,
        tag_name: tag_name.trim(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/tags error:", error);
    return NextResponse.json({ message: "Failed to create tag" }, { status: 500 });
  }
}