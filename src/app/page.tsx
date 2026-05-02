// src/app/page.tsx
// Root page — redirects to /dashboard (authenticated) or /login.

import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/dashboard");
}
