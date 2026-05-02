// src/middleware.helpers.ts
// Edge-runtime-safe JWT verification using `jose`.
// This file must only use APIs available in the Edge runtime.

import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-super-secret-jwt-key-change-this-in-production"
);

/**
 * Verifies a JWT using jose (Edge-compatible).
 * Returns the decoded payload or null if verification fails.
 */
export async function joseVerify(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}
