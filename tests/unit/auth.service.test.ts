import { registerUser, loginUser, signToken, verifyToken } from "../../src/services/auth.service";
import { AppError } from "../../src/utils/response";

describe("Auth Service - Unit Tests", () => {
  describe("signToken / verifyToken", () => {
    it("should sign and verify a JWT", () => {
      const payload = { userId: "abc123", email: "test@example.com" };
      const token = signToken(payload);
      const decoded = verifyToken(token);
      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
    });

    it("should throw on invalid token", () => {
      expect(() => verifyToken("invalid.token.here")).toThrow();
    });
  });

  describe("registerUser", () => {
    it("should create a new user and return token", async () => {
      const { user, token } = await registerUser(
        "Alice",
        "alice@example.com",
        "password123"
      );
      expect(user.name).toBe("Alice");
      expect(user.email).toBe("alice@example.com");
      expect(token).toBeTruthy();
      // Password should not be exposed
      expect((user.toJSON() as Record<string, unknown>).password).toBeUndefined();
    });

    it("should throw 409 if email already exists", async () => {
      await registerUser("Alice", "alice@example.com", "password123");
      await expect(
        registerUser("Alice2", "alice@example.com", "password456")
      ).rejects.toThrow(AppError);
    });
  });

  describe("loginUser", () => {
    it("should return user and token on valid credentials", async () => {
      await registerUser("Bob", "bob@example.com", "mypassword");
      const { user, token } = await loginUser("bob@example.com", "mypassword");
      expect(user.email).toBe("bob@example.com");
      expect(token).toBeTruthy();
    });

    it("should throw 401 on wrong password", async () => {
      await registerUser("Bob", "bob@example.com", "mypassword");
      await expect(loginUser("bob@example.com", "wrongpass")).rejects.toThrow(AppError);
    });

    it("should throw 401 on non-existent email", async () => {
      await expect(loginUser("ghost@example.com", "pass")).rejects.toThrow(AppError);
    });
  });
});
