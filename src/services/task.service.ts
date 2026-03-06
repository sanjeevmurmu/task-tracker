import { Types } from "mongoose";
import { Task, ITask } from "../models/Task";
import { AppError } from "../utils/response";
import { TaskStatus, TaskFilterQuery } from "../types";
import {
  cacheGet,
  cacheSet,
  invalidateUserTasksCache,
  CACHE_KEYS,
} from "./cache.service";

interface TaskFilter {
  owner: Types.ObjectId;
  status?: TaskStatus;
  dueDate?: { $lte?: Date; $gte?: Date };
}

export const getUserTasks = async (
  userId: string,
  query: TaskFilterQuery
): Promise<ITask[]> => {
  const { status, dueBefore, dueAfter } = query;

  // Build a cache key that incorporates the filter params
  const filterSuffix = [
    status ? `s:${status}` : "",
    dueBefore ? `db:${dueBefore}` : "",
    dueAfter ? `da:${dueAfter}` : "",
  ]
    .filter(Boolean)
    .join("_");

  const cacheKey = CACHE_KEYS.userTasks(userId, filterSuffix);

  // Try cache first
  const cached = await cacheGet<ITask[]>(cacheKey);
  if (cached) return cached;

  const filter: TaskFilter = { owner: new Types.ObjectId(userId) };

  if (status) filter.status = status;
  if (dueBefore || dueAfter) {
    filter.dueDate = {};
    if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
    if (dueAfter) filter.dueDate.$gte = new Date(dueAfter);
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });

  await cacheSet(cacheKey, tasks);

  return tasks;
};

export const createTask = async (
  userId: string,
  data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    dueDate?: string;
  }
): Promise<ITask> => {
  const task = await Task.create({
    ...data,
    owner: new Types.ObjectId(userId),
  });

  await invalidateUserTasksCache(userId);

  return task;
};

export const updateTask = async (
  taskId: string,
  userId: string,
  data: Partial<{
    title: string;
    description: string;
    status: TaskStatus;
    dueDate: string;
  }>
): Promise<ITask> => {
  const task = await Task.findOne({
    _id: taskId,
    owner: new Types.ObjectId(userId),
  });

  if (!task) throw new AppError("Task not found", 404);

  Object.assign(task, data);
  await task.save();

  await invalidateUserTasksCache(userId);

  return task;
};

export const deleteTask = async (
  taskId: string,
  userId: string
): Promise<void> => {
  const result = await Task.findOneAndDelete({
    _id: taskId,
    owner: new Types.ObjectId(userId),
  });

  if (!result) throw new AppError("Task not found", 404);

  await invalidateUserTasksCache(userId);
};
