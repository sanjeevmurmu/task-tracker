import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User, IUser } from "../models/User";
import { AppError } from "../utils/response";
import { AuthPayload } from "../types";

export const signToken = (payload: AuthPayload): string => {
  return jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  } as jwt.SignOptions);
};

export const verifyToken = (token: string): AuthPayload => {
  return jwt.verify(token, env.jwt.secret) as AuthPayload;
};

export const registerUser = async (
  name: string,
  email: string,
  password: string
): Promise<{ user: IUser; token: string }> => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError("Email already in use", 409);
  }

  const user = await User.create({ name, email, password });
  const token = signToken({ userId: user.id, email: user.email });

  return { user, token };
};

export const loginUser = async (
  email: string,
  password: string
): Promise<{ user: IUser; token: string }> => {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken({ userId: user.id, email: user.email });
  return { user, token };
};
