import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Todo, Category } from "@/lib/types";

export function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return Promise.all([params, request.json()]).then(([{ id }, body]) => {
    const db = getDb();
    const todoId = Number(id);

    const todo = db.prepare("SELECT * FROM todos WHERE id = ?").get(todoId) as Todo | undefined;
    if (!todo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    const { categoryIds } = body;
    if (!Array.isArray(categoryIds)) {
      return NextResponse.json({ error: "categoryIds must be an array" }, { status: 400 });
    }

    const updateCategories = db.transaction(() => {
      db.prepare("DELETE FROM todo_categories WHERE todo_id = ?").run(todoId);
      const insert = db.prepare("INSERT OR IGNORE INTO todo_categories (todo_id, category_id) VALUES (?, ?)");
      for (const catId of categoryIds) {
        insert.run(todoId, Number(catId));
      }
    });

    updateCategories();

    const categories = db.prepare(`
      SELECT c.* FROM categories c
      JOIN todo_categories tc ON c.id = tc.category_id
      WHERE tc.todo_id = ?
    `).all(todoId) as Category[];

    return NextResponse.json({ ...todo, categories });
  });
}
