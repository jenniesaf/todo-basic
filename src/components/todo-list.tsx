"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { TodoItem } from "@/components/todo-item";
import type { TodoWithCategories } from "@/lib/types";

interface TodoListProps {
  todos: TodoWithCategories[];
  onReorder: (todoId: number, newPosition: number) => void;
  onToggle: (id: number, completed: boolean) => void;
  onEdit: (todo: TodoWithCategories) => void;
  onDelete: (id: number) => void;
}

export function TodoList({ todos, onReorder, onToggle, onEdit, onDelete }: TodoListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = todos.findIndex((t) => t.id === active.id);
    const newIndex = todos.findIndex((t) => t.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const targetTodo = todos[newIndex];
    onReorder(Number(active.id), targetTodo.position);
  };

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-4xl mb-3">📝</div>
        <h3 className="text-lg font-medium text-muted-foreground">No todos yet</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Create your first todo to get started
        </p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
