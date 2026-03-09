"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TodoWithCategories } from "@/lib/types";

const priorityConfig = {
  high: { label: "High", className: "bg-red-500 text-white hover:bg-red-600" },
  medium: { label: "Med", className: "bg-yellow-500 text-white hover:bg-yellow-600" },
  low: { label: "Low", className: "bg-muted text-muted-foreground hover:bg-muted/80" },
};

interface TodoItemProps {
  todo: TodoWithCategories;
  onToggle: (id: number, completed: boolean) => void;
  onEdit: (todo: TodoWithCategories) => void;
  onDelete: (id: number) => void;
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const pConfig = priorityConfig[todo.priority];

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`flex items-start gap-3 p-3 ${
        isDragging ? "z-50 shadow-lg opacity-90" : ""
      } ${todo.completed ? "opacity-60" : ""}`}
    >
      <button
        className="mt-0.5 cursor-grab touch-none text-muted-foreground hover:text-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="mt-0.5">
        <Checkbox
          checked={!!todo.completed}
          onCheckedChange={(checked) => onToggle(todo.id, !!checked)}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-sm font-medium ${
              todo.completed ? "line-through text-muted-foreground" : ""
            }`}
          >
            {todo.title}
          </span>
          <Badge variant="outline" className={pConfig.className + " text-[10px] px-1.5 py-0"}>
            {pConfig.label}
          </Badge>
        </div>
        {todo.description && (
          <p className="mt-0.5 text-xs text-muted-foreground truncate">
            {todo.description}
          </p>
        )}
        {todo.categories && todo.categories.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {todo.categories.map((cat) => (
              <Badge
                key={cat.id}
                variant="secondary"
                className="text-[10px] px-1.5 py-0"
                style={{ borderColor: cat.color, color: cat.color }}
              >
                {cat.name}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => onEdit(todo)}
        >
          <Pencil className="h-3.5 w-3.5" />
          <span className="sr-only">Edit</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(todo.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="sr-only">Delete</span>
        </Button>
      </div>
    </Card>
  );
}
