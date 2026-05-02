// src/services/user.service.ts
// Business logic for user management: validation, password hashing, role checks.

import bcrypt from "bcrypt";
import { Role } from "@prisma/client";
import * as userRepo from "@/repositories/user.repo";
import { signToken } from "@/lib/auth";
import { AppError } from "@/utils/error";

const SALT_ROUNDS = 12;

/**
 * Validates credentials and returns a signed JWT on success.
 */
export async function login(username: string, password: string) {
  const user = await userRepo.findUserByUsername(username);
  if (!user) throw new AppError("Username atau password salah", 401);

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new AppError("Username atau password salah", 401);

  const token = signToken({ id: user.id, username: user.username, role: user.role });

  return {
    token,
    user: { id: user.id, name: user.name, username: user.username, role: user.role },
  };
}

/**
 * Returns all users (admin only — caller must enforce this).
 */
export async function getAllUsers() {
  return userRepo.findAllUsers();
}

export async function getUserById(id: string) {
  const user = await userRepo.findUserById(id);
  if (!user) throw new AppError("User tidak ditemukan", 404);
  return user;
}

/**
 * Creates a new user with a hashed password.
 */
export async function createUser(data: {
  name: string;
  username: string;
  password: string;
  role?: Role;
}) {
  // Check for duplicate username
  const existing = await userRepo.findUserByUsername(data.username);
  if (existing) throw new AppError("Username sudah digunakan", 409);

  const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
  return userRepo.createUser({ ...data, password: hashedPassword });
}

/**
 * Updates user fields. If a new password is provided it will be hashed.
 */
export async function updateUser(
  id: string,
  data: Partial<{ name: string; username: string; password: string; role: Role }>
) {
  const user = await userRepo.findUserById(id);
  if (!user) throw new AppError("User tidak ditemukan", 404);

  if (data.username && data.username !== user.username) {
    const existing = await userRepo.findUserByUsername(data.username);
    if (existing) throw new AppError("Username sudah digunakan", 409);
  }

  if (data.password) {
    data.password = await bcrypt.hash(data.password, SALT_ROUNDS);
  }

  return userRepo.updateUser(id, data);
}

export async function deleteUser(id: string) {
  const user = await userRepo.findUserById(id);
  if (!user) throw new AppError("User tidak ditemukan", 404);
  return userRepo.deleteUser(id);
}
