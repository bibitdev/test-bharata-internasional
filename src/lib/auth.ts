// src/lib/auth.ts
// JWT utility functions: sign, verify, and extract token from request.

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_EXPIRES_IN = "8h";

export interface JwtPayload {
  id: string;
  username: string;
  role: "admin" | "operator";
}

/**
 * Signs a JWT token with the given payload.
 */
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Verifies and decodes a JWT token.
 * Throws if the token is invalid or expired.
 */
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

/**
 * Extracts the Bearer token from the Authorization header.
 * Returns null if not found.
 */
export function extractToken(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

/**
 * Verifies the token from a request's Authorization header.
 * Returns the payload or null if invalid.
 */
export function verifyRequest(request: Request): JwtPayload | null {
  const authHeader = request.headers.get("Authorization");
  const token = extractToken(authHeader);
  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}
