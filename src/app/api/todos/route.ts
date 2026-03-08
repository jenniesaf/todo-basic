import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Todo, Category } from "@/lib/types";

export function GET(request: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(request.url);

  const search = searchParams.get("search") || "";
  const priority = searchParams.get("priority") || "";
  const category = searchParams.get("category") || "";
  const completed = searchParams.get("completed") || "";

  let query = "SELECT DISTINCT t.* FROM todos t";
  const params: (string | number)[] = [];

  if (category) {
    query += " JOIN todo_categories tc ON t.id = tc.todo_id";
  }

  const conditions: string[] = [];

  if (search) {
    conditions.push("(t.title LIKE ? OR t.description LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  if (priority) {
    conditions.push("t.priority = ?");
    params.push(priority);
  }

  if (category) {
    conditions.push("tc.category_id = ?");
    params.push(Number(category));
  }

  if (completed === "true") {
    conditions.push("t.completed = 1");
  } else if (completed === "false") {
    conditions.push("t.completed = 0");
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += " ORDER BY t.position ASC";

  const todos = db.prepare(query).all(...params) as Todo[];

  // Attach categories to each todo
  const getCats = db.prepare(`
    SELECT c.* FROM categories c
    JOIN todo_categories tc ON c.id = tc.category_id
    WHERE tc.todo_id = ?
  `);

  const todosWithCategories = todos.map((todo) => ({
    ...todo,
    categories: getCats.all(todo.id) as Category[],
  }));

  return NextResponse.json(todosWithCategories);
}

export function POST(request: NextRequest) {
  return request.json().then((body) => {
    const db = getDb();
    const { title, description = "", priority = "medium", categoryIds = [] } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const validPriorities = ["low", "medium", "high"];
    if (!validPriorities.includes(priority)) {
      return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
    }

    // Get next position
    const maxPos = db.prepare("SELECT COALESCE(MAX(position), -1) as maxPos FROM todos").get() as { maxPos: number };
    const position = maxPos.maxPos + 1;

    const result = db.prepare(
      "INSERT INTO todos (title, description, priority, position) VALUES (?, ?, ?, ?)"
    ).run(title.trim(), description.trim(), priority, position);

    const todoId = result.lastInsertRowid as number;

    // Attach categories
    if (Array.isArray(categoryIds) && categoryIds.length > 0) {
      const attachCat = db.prepare("INSERT OR IGNORE INTO todo_categories (todo_id, category_id) VALUES (?, ?)");
      for (const catId of categoryIds) {
        attachCat.run(todoId, Number(catId));
      }
    }

    const todo = db.prepare("SELECT * FROM todos WHERE id = ?").get(todoId) as Todo;
    const categories = db.prepare(`
      SELECT c.* FROM categories c
      JOIN todo_categories tc ON c.id = tc.category_id
      WHERE tc.todo_id = ?
    `).all(todoId) as Category[];

    return NextResponse.json({ ...todo, categories }, { status: 201 });
  });
}
