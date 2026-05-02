"use client";
// src/hooks/useSocket.ts
// Custom hook that connects to the Socket.io server and listens for
// real-time stock update events. Calls updateStokLocally when received.

import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

interface StokUpdatePayload {
  id: string;
  nama: string;
  stok: number;
}

interface UseSocketOptions {
  onStokUpdate?: (data: StokUpdatePayload) => void;
}

export function useSocket({ onStokUpdate }: UseSocketOptions = {}) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

    const socket = io(appUrl, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("[Socket.io] Connected:", socket.id);
    });

    socket.on("stok:update", (data: StokUpdatePayload) => {
      onStokUpdate?.(data);
    });

    socket.on("disconnect", (reason) => {
      console.log("[Socket.io] Disconnected:", reason);
    });

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return socketRef;
}
