import request from "supertest";
import app from "../../src/app";

describe("Auth Routes - Integration Tests", () => {
  describe("POST /api/auth/signup", () => {
    it("should create a new user", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        name: "Alice",
        email: "alice@example.com",
        password: "password123",
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user.email).toBe("alice@example.com");
      expect(res.body.data.user.password).toBeUndefined();
    });

    it("should return 400 for invalid email", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        name: "Alice",
        email: "not-an-email",
        password: "password123",
      });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for short password", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        name: "Alice",
        email: "alice@example.com",
        password: "123",
      });
      expect(res.status).toBe(400);
    });

    it("should return 409 for duplicate email", async () => {
      await request(app).post("/api/auth/signup").send({
        name: "Alice",
        email: "alice@example.com",
        password: "password123",
      });
      const res = await request(app).post("/api/auth/signup").send({
        name: "Alice2",
        email: "alice@example.com",
        password: "password456",
      });
      expect(res.status).toBe(409);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/signup").send({
        name: "Bob",
        email: "bob@example.com",
        password: "mypassword",
      });
    });

    it("should login successfully", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
        password: "mypassword",
      });
      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeTruthy();
    });

    it("should return 401 for wrong password", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
        password: "wrongpassword",
      });
      expect(res.status).toBe(401);
    });

    it("should return 401 for unknown email", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "ghost@example.com",
        password: "password",
      });
      expect(res.status).toBe(401);
    });
  });
});
