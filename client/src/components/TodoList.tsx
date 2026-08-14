import type { DragEndEvent } from "@dnd-kit/core";
import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import type { Priority, Todo } from "../types/todo";
import { TodoItem } from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onPriorityChange: (id: string, priority: Priority) => void;
  onReorder: (todos: Todo[]) => void;
}

export function TodoList({
  todos,
  onToggle,
  onDelete,
  onPriorityChange,
  onReorder,
}: TodoListProps) {
  if (todos.length === 0) {
    return (
      <p className="text-sm text-slate-400 text-center py-8">
        No todos yet — add one above.
      </p>
    );
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    
    if (!over) {
      return;
    }

    
    if (active.id === over.id) {
      return;
    }

    const oldIndex = todos.findIndex(
      (todo) => todo.id === active.id
    );

    const newIndex = todos.findIndex(
      (todo) => todo.id === over.id
    );

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

   
    const reorderedTodos = arrayMove(
      todos,
      oldIndex,
      newIndex
    );

    
    onReorder(reorderedTodos);
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={todos.map((todo) => todo.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="flex flex-col gap-2">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
              onPriorityChange={onPriorityChange}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}