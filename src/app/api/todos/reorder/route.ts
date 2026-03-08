import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Todo } from "@/lib/types";

export function PATCH(request: NextRequest) {
  return request.json().then((body) => {
    const db = getDb();
    const { todoId, newPosition } = body;

    if (typeof todoId !== "number" || typeof newPosition !== "number") {
      return NextResponse.json({ error: "todoId and newPosition are required numbers" }, { status: 400 });
    }

    const todo = db.prepare("SELECT * FROM todos WHERE id = ?").get(todoId) as Todo | undefined;
    if (!todo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    const oldPosition = todo.position;

    if (oldPosition === newPosition) {
      return NextResponse.json({ success: true });
    }

    const reorder = db.transaction(() => {
      if (oldPosition < newPosition) {
        // Moving down: shift items between old+1 and new up by 1
        db.prepare(
          "UPDATE todos SET position = position - 1 WHERE position > ? AND position <= ?"
        ).run(oldPosition, newPosition);
      } else {
        // Moving up: shift items between new and old-1 down by 1
        db.prepare(
          "UPDATE todos SET position = position + 1 WHERE position >= ? AND position < ?"
        ).run(newPosition, oldPosition);
      }
      db.prepare("UPDATE todos SET position = ?, updated_at = datetime('now') WHERE id = ?").run(
        newPosition,
        todoId
      );
    });

    reorder();
    return NextResponse.json({ success: true });
  });
}
