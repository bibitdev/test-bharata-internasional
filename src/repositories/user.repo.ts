// src/repositories/user.repo.ts
// Raw database operations for the User model.
// Never contains business logic — that belongs in the service layer.

import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

export async function findUserByUsername(username: string) {
  return prisma.user.findUnique({ where: { username } });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, username: true, role: true, createdAt: true },
  });
}

export async function findAllUsers() {
  return prisma.user.findMany({
    select: { id: true, name: true, username: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createUser(data: {
  name: string;
  username: string;
  password: string;
  role?: Role;
}) {
  return prisma.user.create({ data });
}

export async function updateUser(
  id: string,
  data: Partial<{ name: string; username: string; password: string; role: Role }>
) {
  return prisma.user.update({ where: { id }, data });
}

export async function deleteUser(id: string) {
  return prisma.user.delete({ where: { id } });
}
