import { userRepository } from "../../repositories/users.repository.js";
import { hashPassword, comparePassword } from "../../lib/hash.js";
import { generateTokens } from "../../lib/jwt.js";
import { ConflictError, UnauthorizedError } from "../../utils/errors.js";
import type { UserRole } from "@prisma/client";

/**
 * Auth Service - Business logic for user authentication
 */

interface RegisterUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole | undefined;
}

interface LoginInput {
  email: string;
  password: string;
}

export const loginUser = async ({ email, password }: LoginInput) => {
  const user = await userRepository.findByEmail(email);

  if (!user || !(await comparePassword(password, user.password))) {
    throw new UnauthorizedError("Invalid credentials");
  }

  if (user.status !== "ACTIVE") {
    throw new UnauthorizedError("Account is not active");
  }

  // Update last login
  await userRepository.update(user.id, {
    lastLoginAt: new Date(),
  });

  const tokens = generateTokens({
    userId: user.id,
    email: user.email,
    role: user.role,
    type: "admin",
  });

  const { password: _, ...safeUser } = user;

  return {
    user: safeUser,
    ...tokens,
  };
};

export const registerUser = async (input: RegisterUserInput) => {
  const exists = await userRepository.findByEmail(input.email);

  if (exists) {
    throw new ConflictError("User with this email already exists");
  }

  const hashedPassword = await hashPassword(input.password);

  const user = await userRepository.create({
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    password: hashedPassword,
    role: input.role || "ADMIN",
    status: "ACTIVE",
  });

  const tokens = generateTokens({
    userId: user.id,
    email: user.email,
    role: user.role,
    type: "admin",
  });

  const { password: _, ...safeUser } = user;

  return {
    user: safeUser,
    ...tokens,
  };
};
