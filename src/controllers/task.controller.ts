import { Response, NextFunction } from "express";
import { AuthRequest, TaskFilterQuery } from "../types";
import {
  getUserTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/task.service";
import { sendSuccess } from "../utils/response";

export const listTasks = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const tasks = await getUserTasks(userId, req.query as TaskFilterQuery);
    sendSuccess(res, { tasks, count: tasks.length }, "Tasks fetched successfully");
  } catch (err) {
    next(err);
  }
};

export const create = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const task = await createTask(userId, req.body);
    sendSuccess(res, { task }, "Task created", 201);
  } catch (err) {
    next(err);
  }
};

export const update = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const task = await updateTask(req.params.id, userId, req.body);
    sendSuccess(res, { task }, "Task updated");
  } catch (err) {
    next(err);
  }
};

export const remove = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    await deleteTask(req.params.id, userId);
    sendSuccess(res, null, "Task deleted");
  } catch (err) {
    next(err);
  }
};
