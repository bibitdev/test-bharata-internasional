// server.ts
// Custom Next.js server that mounts Socket.io on the same HTTP server.
// Run with: npx ts-node --project tsconfig.server.json server.ts
// Or via: npm run dev (after updating package.json scripts below)

import { createServer } from "http";
import next from "next";
import { initSocketServer } from "./src/lib/socket";

const port = parseInt(process.env.PORT || "3000", 10);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  // Attach Socket.io to the HTTP server
  initSocketServer(httpServer);

  httpServer.listen(port, () => {
    console.log(`> Server running at http://localhost:${port} [${dev ? "dev" : "production"}]`);
  });
});
