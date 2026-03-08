import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Todo, Category } from "@/lib/types";

export function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return params.then(({ id }) => {
    const db = getDb();
    const todo = db.prepare("SELECT * FROM todos WHERE id = ?").get(Number(id)) as Todo | undefined;

    if (!todo) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const categories = db.prepare(`
      SELECT c.* FROM categories c
      JOIN todo_categories tc ON c.id = tc.category_id
      WHERE tc.todo_id = ?
    `).all(todo.id) as Category[];

    return NextResponse.json({ ...todo, categories });
  });
}

export function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return Promise.all([params, request.json()]).then(([{ id }, body]) => {
    const db = getDb();
    const todoId = Number(id);

    const existing = db.prepare("SELECT * FROM todos WHERE id = ?").get(todoId) as Todo | undefined;
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { title, description, completed, priority } = body;

    const updates: string[] = [];
    const values: (string | number)[] = [];

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length === 0) {
        return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
      }
      updates.push("title = ?");
      values.push(title.trim());
    }

    if (description !== undefined) {
      updates.push("description = ?");
      values.push(String(description).trim());
    }

    if (completed !== undefined) {
      updates.push("completed = ?");
      values.push(completed ? 1 : 0);
    }

    if (priority !== undefined) {
      const validPriorities = ["low", "medium", "high"];
      if (!validPriorities.includes(priority)) {
        return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
      }
      updates.push("priority = ?");
      values.push(priority);
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(todoId);
      db.prepare(`UPDATE todos SET ${updates.join(", ")} WHERE id = ?`).run(...values);
    }

    const todo = db.prepare("SELECT * FROM todos WHERE id = ?").get(todoId) as Todo;
    const categories = db.prepare(`
      SELECT c.* FROM categories c
      JOIN todo_categories tc ON c.id = tc.category_id
      WHERE tc.todo_id = ?
    `).all(todoId) as Category[];

    return NextResponse.json({ ...todo, categories });
  });
}

export function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return params.then(({ id }) => {
    const db = getDb();
    const todoId = Number(id);

    const existing = db.prepare("SELECT * FROM todos WHERE id = ?").get(todoId) as Todo | undefined;
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    db.prepare("DELETE FROM todos WHERE id = ?").run(todoId);
    return NextResponse.json({ success: true });
  });
}
