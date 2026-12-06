import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

// POST /api/auth/login  { email, password }
export async function POST(request: Request) {
  const body = (await readJson(request)) as { email?: unknown; password?: unknown } | undefined;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return jsonError(422, "Enter your email and password.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return jsonError(403, "Confirm your email first — check your inbox for the link.");
    }
    if (error.status === 400 || error.code === "invalid_credentials") {
      return jsonError(401, "Email or password is incorrect.");
    }
    console.error("Login failed:", error);
    return jsonError(500, "Could not sign you in. Please try again.");
  }

  // Session cookies were set on the response by the server client.
  return NextResponse.json({ user: { id: data.user.id, email: data.user.email } });
}
