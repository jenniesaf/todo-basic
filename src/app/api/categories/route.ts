import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Category } from "@/lib/types";

export function GET() {
  const db = getDb();
  const categories = db.prepare("SELECT * FROM categories ORDER BY name ASC").all() as Category[];
  return NextResponse.json(categories);
}

export function POST(request: NextRequest) {
  return request.json().then((body) => {
    const db = getDb();
    const { name, color } = body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (!color || typeof color !== "string") {
      return NextResponse.json({ error: "Color is required" }, { status: 400 });
    }

    try {
      const result = db.prepare("INSERT INTO categories (name, color) VALUES (?, ?)").run(
        name.trim(),
        color.trim()
      );
      const category = db.prepare("SELECT * FROM categories WHERE id = ?").get(
        result.lastInsertRowid
      ) as Category;
      return NextResponse.json(category, { status: 201 });
    } catch {
      return NextResponse.json({ error: "Category name already exists" }, { status: 409 });
    }
  });
}
