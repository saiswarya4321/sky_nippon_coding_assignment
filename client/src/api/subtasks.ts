import type { Subtask } from "../types/todo";

const API_URL =
  import.meta.env.VITE_API_URL ??
  "http://localhost:4000/api";

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));

    throw new Error(
      body.error ?? `Request failed: ${res.status}`
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export function fetchSubtasks(
  todoId: string
): Promise<Subtask[]> {
  return request<Subtask[]>(
    `/todos/${todoId}/subtasks`
  );
}

export function createSubtask(
  todoId: string,
  text: string
): Promise<Subtask> {
  return request<Subtask>(
    `/todos/${todoId}/subtasks`,
    {
      method: "POST",
      body: JSON.stringify({ text }),
    }
  );
}

export function updateSubtask(
  id: string,
  patch: Partial<Pick<Subtask, "text" | "completed">>
): Promise<Subtask> {
  return request<Subtask>(
    `/subtasks/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(patch),
    }
  );
}

export function deleteSubtask(
  id: string
): Promise<void> {
  return request<void>(
    `/subtasks/${id}`,
    {
      method: "DELETE",
    }
  );
}