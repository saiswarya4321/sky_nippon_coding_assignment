import {
  Router,
  type Request,
  type Response,
} from "express";

import { prisma } from "../db";
import { asyncHandler } from "../asyncHandler";

export const subtasksRouter = Router();

subtasksRouter.get(
  "/todos/:todoId/subtasks",
  asyncHandler(async (req: Request, res: Response) => {
    const { todoId } = req.params;

    const subtasks = await prisma.subtask.findMany({
      where: {
        todoId,
      },
      orderBy: {
        id: "asc",
      },
    });

    res.json(subtasks);
  })
);

subtasksRouter.post(
  "/todos/:todoId/subtasks",
  asyncHandler(async (req: Request, res: Response) => {
    const { todoId } = req.params;
    const { text } = req.body ?? {};

    if (
      typeof text !== "string" ||
      text.trim().length === 0
    ) {
      return res.status(400).json({
        error: "text is required",
      });
    }

    const todo = await prisma.todo.findUnique({
      where: {
        id: todoId,
      },
    });

    if (!todo) {
      return res.status(404).json({
        error: "todo not found",
      });
    }

    const subtask = await prisma.subtask.create({
      data: {
        id: crypto.randomUUID(),
        todoId,
        text: text.trim(),
      },
    });

    res.status(201).json(subtask);
  })
);

subtasksRouter.patch(
  "/subtasks/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { text, completed } = req.body ?? {};

    const existing = await prisma.subtask.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      return res.status(404).json({
        error: "subtask not found",
      });
    }

    const updated = await prisma.subtask.update({
      where: {
        id,
      },
      data: {
        ...(text !== undefined
          ? { text: text.trim() }
          : {}),
        ...(completed !== undefined
          ? { completed }
          : {}),
      },
    });

    res.json(updated);
  })
);

subtasksRouter.delete(
  "/subtasks/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const existing = await prisma.subtask.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      return res.status(404).json({
        error: "subtask not found",
      });
    }

    await prisma.subtask.delete({
      where: {
        id,
      },
    });

    res.status(204).send();
  })
);