import request from "supertest";
import app from "../../src/app";

const createUserAndLogin = async (
  email = `user-${Date.now()}@example.com`
): Promise<string> => {
  await request(app).post("/api/auth/signup").send({
    name: "Test User",
    email,
    password: "password123",
  });
  const login = await request(app).post("/api/auth/login").send({
    email,
    password: "password123",
  });
  return login.body.data.token;
};

describe("Task Routes - Integration Tests", () => {
  describe("GET /api/tasks", () => {
    it("should return 401 without token", async () => {
      const res = await request(app).get("/api/tasks");
      expect(res.status).toBe(401);
    });

    it("should return empty array initially", async () => {
      const token = await createUserAndLogin();
      const res = await request(app)
        .get("/api/tasks")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data.tasks).toHaveLength(0);
    });

    it("should filter tasks by status", async () => {
      const token = await createUserAndLogin();
      await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Pending task", status: "pending" });
      await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Done task", status: "completed" });

      const res = await request(app)
        .get("/api/tasks?status=pending")
        .set("Authorization", `Bearer ${token}`);
      expect(res.body.data.tasks).toHaveLength(1);
      expect(res.body.data.tasks[0].title).toBe("Pending task");
    });
  });

  describe("POST /api/tasks", () => {
    it("should create a task", async () => {
      const token = await createUserAndLogin();
      const res = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "New Task",
          description: "Task description",
        });
      expect(res.status).toBe(201);
      expect(res.body.data.task.title).toBe("New Task");
      expect(res.body.data.task.status).toBe("pending");
    });

    it("should return 400 for missing title", async () => {
      const token = await createUserAndLogin();
      const res = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ description: "No title" });
      expect(res.status).toBe(400);
    });
  });

  describe("PUT /api/tasks/:id", () => {
    it("should update a task", async () => {
      const token = await createUserAndLogin();
      const created = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Old title" });

      const taskId = created.body.data.task._id;
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Updated title", status: "completed" });

      expect(res.status).toBe(200);
      expect(res.body.data.task.title).toBe("Updated title");
      expect(res.body.data.task.status).toBe("completed");
    });

    it("should return 404 for non-existent task", async () => {
      const token = await createUserAndLogin();
      const res = await request(app)
        .put("/api/tasks/64f1a2b3c4d5e6f7a8b9c0d1")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "nope" });
      expect(res.status).toBe(404);
    });

    it("should not update another user's task", async () => {
      const token1 = await createUserAndLogin(`u1-${Date.now()}@x.com`);
      const token2 = await createUserAndLogin(`u2-${Date.now()}@x.com`);

      const created = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token1}`)
        .send({ title: "u1 task" });

      const taskId = created.body.data.task._id;
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set("Authorization", `Bearer ${token2}`)
        .send({ title: "hijacked" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/tasks/:id", () => {
    it("should delete a task", async () => {
      const token = await createUserAndLogin();
      const created = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Delete me" });

      const taskId = created.body.data.task._id;
      const del = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(del.status).toBe(200);

      const list = await request(app)
        .get("/api/tasks")
        .set("Authorization", `Bearer ${token}`);
      expect(list.body.data.tasks).toHaveLength(0);
    });

    it("should return 404 for non-existent task", async () => {
      const token = await createUserAndLogin();
      const res = await request(app)
        .delete("/api/tasks/64f1a2b3c4d5e6f7a8b9c0d1")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
    });
  });
});
