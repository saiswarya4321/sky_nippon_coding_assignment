import { useEffect, useState } from "react";

import type {
  Todo,
  Priority,
  Subtask,
} from "../types/todo";

import { PrioritySelect } from "./PrioritySelect";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import * as subtaskApi from "../api/subtasks";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onPriorityChange: (
    id: string,
    priority: Priority
  ) => void;
}

export function TodoItem({
  todo,
  onToggle,
  onDelete,
  onPriorityChange,
}: TodoItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: todo.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [subtaskText, setSubtaskText] = useState("");
  const [isAddingSubtask, setIsAddingSubtask] =
    useState(false);
  const [subtaskError, setSubtaskError] =
    useState<string | null>(null);

  
  useEffect(() => {
    subtaskApi
      .fetchSubtasks(todo.id)
      .then(setSubtasks)
      .catch((err) =>
        setSubtaskError((err as Error).message)
      );
  }, [todo.id]);

  
  const handleAddSubtask = async () => {
    const text = subtaskText.trim();

    if (!text || isAddingSubtask) {
      return;
    }

    try {
      setIsAddingSubtask(true);
      setSubtaskError(null);

      const newSubtask =
        await subtaskApi.createSubtask(
          todo.id,
          text
        );

      setSubtasks((prev) => [
        ...prev,
        newSubtask,
      ]);

      setSubtaskText("");
    } catch (err) {
      setSubtaskError(
        (err as Error).message
      );
    } finally {
      setIsAddingSubtask(false);
    }
  };

  
  const handleToggleSubtask = async (
    subtask: Subtask
  ) => {
    try {
      setSubtaskError(null);

      const updated =
        await subtaskApi.updateSubtask(
          subtask.id,
          {
            completed: !subtask.completed,
          }
        );

      setSubtasks((prev) =>
        prev.map((item) =>
          item.id === updated.id
            ? updated
            : item
        )
      );
    } catch (err) {
      setSubtaskError(
        (err as Error).message
      );
    }
  };

  // Delete subtask
  const handleDeleteSubtask = async (
    id: string
  ) => {
    try {
      setSubtaskError(null);

      await subtaskApi.deleteSubtask(id);

      setSubtasks((prev) =>
        prev.filter(
          (item) => item.id !== id
        )
      );
    } catch (err) {
      setSubtaskError(
        (err as Error).message
      );
    }
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="rounded-lg border border-slate-200 bg-white shadow-sm"
    >
      
      <div className="flex items-center gap-3 px-3 py-2">
        
        <button
          type="button"
          {...listeners}
          className="cursor-grab touch-none text-slate-400 hover:text-slate-600"
          aria-label={`Drag "${todo.title}"`}
          title="Drag to reorder"
        >
          ⋮⋮
        </button>

        
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() =>
            onToggle(todo.id)
          }
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
          aria-label={`Mark "${todo.title}" as ${
            todo.completed
              ? "not completed"
              : "completed"
          }`}
        />

        {/* Todo title */}
        <span
          className={`flex-1 text-sm ${
            todo.completed
              ? "line-through text-slate-400"
              : "text-slate-800"
          }`}
        >
          {todo.title}
        </span>

        {/* Priority */}
        <PrioritySelect
          value={todo.priority}
          onChange={(priority) =>
            onPriorityChange(
              todo.id,
              priority
            )
          }
        />

        
        <button
          type="button"
          onClick={() =>
            onDelete(todo.id)
          }
          className="text-slate-400 hover:text-rose-600 text-sm px-1"
          aria-label={`Delete "${todo.title}"`}
          title="Delete"
        >
          ✕
        </button>
      </div>

      
      <div className="border-t border-slate-100 px-10 py-3">
        <p className="mb-2 text-xs font-medium text-slate-500">
          Subtasks
        </p>

       
        <div className="flex flex-col gap-2">
          {subtasks.map((subtask) => (
            <div
              key={subtask.id}
              className="flex items-center gap-2"
            >
              <input
                type="checkbox"
                checked={subtask.completed}
                onChange={() =>
                  handleToggleSubtask(
                    subtask
                  )
                }
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
              />

              <span
                className={`flex-1 text-xs ${
                  subtask.completed
                    ? "line-through text-slate-400"
                    : "text-slate-600"
                }`}
              >
                {subtask.text}
              </span>

              <button
                type="button"
                onClick={() =>
                  handleDeleteSubtask(
                    subtask.id
                  )
                }
                className="text-xs text-slate-400 hover:text-rose-600"
                title="Delete subtask"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

      
        {subtaskError && (
          <p className="mt-2 text-xs text-rose-600">
            {subtaskError}
          </p>
        )}

       
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={subtaskText}
            onChange={(e) =>
              setSubtaskText(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddSubtask();
              }
            }}
            placeholder="Add a subtask..."
            className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          <button
            type="button"
            onClick={handleAddSubtask}
            disabled={
              !subtaskText.trim() ||
              isAddingSubtask
            }
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAddingSubtask
              ? "Adding..."
              : "Add"}
          </button>
        </div>
      </div>
    </li>
  );
}