// src/lib/socket.ts
// Socket.io server instance singleton.
// Because Next.js API routes are stateless serverless functions by default,
// Socket.io requires a custom server (server.ts) to maintain persistent
// WebSocket connections. This file exports a helper to initialise the
// Socket.io server if it has not already been attached to the HTTP server.

import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";

declare global {
  var _io: SocketIOServer | undefined;
}

let io: SocketIOServer;

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  if (global._io) {
    io = global._io;
    return io;
  }

  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);
    socket.on("disconnect", () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  global._io = io;
  return io;
}

/**
 * Returns the current Socket.io server instance.
 * Throws if initSocketServer has not been called yet.
 */
export function getIO(): SocketIOServer {
  if (!global._io) throw new Error("Socket.io server not initialised");
  return global._io;
}

/**
 * Broadcasts a stock update event to all connected clients.
 * Called from the transaksi API route after a successful transaction.
 */
export function emitStokUpdate(barang: { id: string; nama: string; stok: number }) {
  try {
    const io = getIO();
    io.emit("stok:update", barang);
  } catch {
    // Socket server not initialised in this environment (e.g. Vercel serverless)
    console.warn("[Socket.io] Could not emit stok:update — server not running");
  }
}
