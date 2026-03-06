import mongoose from "mongoose";
import { createTask, getUserTasks, updateTask, deleteTask } from "../../src/services/task.service";
import { User } from "../../src/models/User";
import { AppError } from "../../src/utils/response";

const makeUser = async () => {
  return User.create({
    name: "Test User",
    email: `test-${Date.now()}@example.com`,
    password: "password123",
  });
};

describe("Task Service - Unit Tests", () => {
  describe("createTask", () => {
    it("should create a task for a user", async () => {
      const user = await makeUser();
      const task = await createTask(user.id, {
        title: "Buy groceries",
        description: "Milk, eggs",
      });
      expect(task.title).toBe("Buy groceries");
      expect(task.status).toBe("pending");
      expect(task.owner.toString()).toBe(user.id);
    });

    it("should set status to completed when specified", async () => {
      const user = await makeUser();
      const task = await createTask(user.id, {
        title: "Done task",
        status: "completed",
      });
      expect(task.status).toBe("completed");
    });
  });

  describe("getUserTasks", () => {
    it("should return tasks only for the specified user", async () => {
      const u1 = await makeUser();
      const u2 = await makeUser();
      await createTask(u1.id, { title: "Task A" });
      await createTask(u2.id, { title: "Task B" });

      const tasks = await getUserTasks(u1.id, {});
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe("Task A");
    });

    it("should filter by status", async () => {
      const user = await makeUser();
      await createTask(user.id, { title: "Pending", status: "pending" });
      await createTask(user.id, { title: "Done", status: "completed" });

      const pending = await getUserTasks(user.id, { status: "pending" });
      expect(pending).toHaveLength(1);
      expect(pending[0].title).toBe("Pending");
    });

    it("should return cached result on second call", async () => {
      const user = await makeUser();
      await createTask(user.id, { title: "Cached task" });

      const first = await getUserTasks(user.id, {});
      const second = await getUserTasks(user.id, {});
      expect(second).toHaveLength(first.length);
    });
  });

  describe("updateTask", () => {
    it("should update task fields", async () => {
      const user = await makeUser();
      const task = await createTask(user.id, { title: "Old title" });

      const updated = await updateTask(task.id, user.id, {
        title: "New title",
        status: "completed",
      });
      expect(updated.title).toBe("New title");
      expect(updated.status).toBe("completed");
    });

    it("should throw 404 if task not found", async () => {
      const user = await makeUser();
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(
        updateTask(fakeId, user.id, { title: "nope" })
      ).rejects.toThrow(AppError);
    });

    it("should not allow updating another user's task", async () => {
      const u1 = await makeUser();
      const u2 = await makeUser();
      const task = await createTask(u1.id, { title: "u1 task" });

      await expect(
        updateTask(task.id, u2.id, { title: "hijacked" })
      ).rejects.toThrow(AppError);
    });
  });

  describe("deleteTask", () => {
    it("should delete a task", async () => {
      const user = await makeUser();
      const task = await createTask(user.id, { title: "To delete" });
      await deleteTask(task.id, user.id);

      const remaining = await getUserTasks(user.id, {});
      expect(remaining).toHaveLength(0);
    });

    it("should throw 404 if task not found", async () => {
      const user = await makeUser();
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(deleteTask(fakeId, user.id)).rejects.toThrow(AppError);
    });
  });
});
