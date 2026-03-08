"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
      className={`flex items-center gap-3 p-3 ${
        isDragging ? "z-50 shadow-lg opacity-90" : ""
      } ${todo.completed ? "opacity-60" : ""}`}
    >
      <button
        className="cursor-grab touch-none text-muted-foreground hover:text-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <Checkbox
        checked={!!todo.completed}
        onCheckedChange={(checked) => onToggle(todo.id, !!checked)}
      />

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

      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
            <span className="sr-only">Actions</span>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3.625 7.5C3.625 8.12132 3.12132 8.625 2.5 8.625C1.87868 8.625 1.375 8.12132 1.375 7.5C1.375 6.87868 1.87868 6.375 2.5 6.375C3.12132 6.375 3.625 6.87868 3.625 7.5ZM8.625 7.5C8.625 8.12132 8.12132 8.625 7.5 8.625C6.87868 8.625 6.375 8.12132 6.375 7.5C6.375 6.87868 6.87868 6.375 7.5 6.375C8.12132 6.375 8.625 6.87868 8.625 7.5ZM13.625 7.5C13.625 8.12132 13.1213 8.625 12.5 8.625C11.8787 8.625 11.375 8.12132 11.375 7.5C11.375 6.87868 11.8787 6.375 12.5 6.375C13.1213 6.375 13.625 6.87868 13.625 7.5Z" fill="currentColor"/>
            </svg>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onEdit(todo)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => onDelete(todo.id)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Card>
  );
}
