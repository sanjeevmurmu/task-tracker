import { Request, Response, NextFunction } from "express";
import { registerUser, loginUser } from "../services/auth.service";
import { sendSuccess } from "../utils/response";

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password } = req.body;
    const { user, token } = await registerUser(name, email, password);
    sendSuccess(res, { user, token }, "User created successfully", 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser(email, password);
    sendSuccess(res, { user, token }, "Login successful");
  } catch (err) {
    next(err);
  }
};
