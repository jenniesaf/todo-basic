"use client";

import { useState, useCallback, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FilterBar } from "@/components/filter-bar";
import { TodoList } from "@/components/todo-list";
import { TodoForm } from "@/components/todo-form";
import { CategoryManager } from "@/components/category-manager";
import { toast } from "sonner";
import type { TodoWithCategories } from "@/lib/types";

export default function HomePage() {
  const [todos, setTodos] = useState<TodoWithCategories[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", priority: "", category: "", completed: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoWithCategories | null>(null);

  const fetchTodos = useCallback(async (f = filters) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.search) params.set("search", f.search);
    if (f.priority) params.set("priority", f.priority);
    if (f.category) params.set("category", f.category);
    if (f.completed) params.set("completed", f.completed);

    try {
      const res = await fetch(`/api/todos?${params.toString()}`);
      const data = await res.json();
      setTodos(data);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleFiltersChange = useCallback(
    (newFilters: typeof filters) => {
      setFilters(newFilters);
      fetchTodos(newFilters);
    },
    [fetchTodos]
  );

  const handleToggle = async (id: number, completed: boolean) => {
    // Optimistic update
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: completed ? 1 : 0 } : t))
    );

    await fetch(`/api/todos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
  };

  const handleDelete = async (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));

    await fetch(`/api/todos/${id}`, { method: "DELETE" });
    toast.success("Todo deleted");
  };

  const handleReorder = async (todoId: number, newPosition: number) => {
    // Optimistic: reorder locally
    const oldIndex = todos.findIndex((t) => t.id === todoId);
    const newIndex = todos.findIndex((t) => t.position === newPosition);
    if (oldIndex === -1 || newIndex === -1) return;

    const updated = [...todos];
    const [moved] = updated.splice(oldIndex, 1);
    updated.splice(newIndex, 0, moved);
    // Reassign positions
    updated.forEach((t, i) => (t.position = i));
    setTodos(updated);

    await fetch("/api/todos/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todoId, newPosition }),
    });
  };

  const handleSave = () => {
    fetchTodos();
    setEditingTodo(null);
    toast.success(editingTodo ? "Todo updated" : "Todo created");
  };

  const handleEdit = (todo: TodoWithCategories) => {
    setEditingTodo(todo);
    setFormOpen(true);
  };

  // Keyboard shortcut: Ctrl+N to create
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        setEditingTodo(null);
        setFormOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterBar onFiltersChange={handleFiltersChange} />
        <div className="flex items-center gap-2">
          <CategoryManager />
          <Button onClick={() => { setEditingTodo(null); setFormOpen(true); }}>
            <Plus className="mr-1 h-4 w-4" />
            New Todo
          </Button>
        </div>
      </div>

      <Separator />

      {loading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>
      ) : (
        <TodoList
          todos={todos}
          onReorder={handleReorder}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      <TodoForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingTodo(null);
        }}
        todo={editingTodo}
        onSave={handleSave}
      />
    </div>
  );
}
