import { Response, NextFunction } from "express";
import { verifyToken } from "../services/auth.service";
import { AuthRequest } from "../types";
import { sendError } from "../utils/response";

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    sendError(res, "Authorization token required", 401);
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    sendError(res, "Invalid or expired token", 401);
  }
};
