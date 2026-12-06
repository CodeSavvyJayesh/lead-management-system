import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// POST /api/auth/register  { fullName, email, password }
export async function POST(request: Request) {
  const body = (await readJson(request)) as Record<string, unknown> | undefined;
  const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  const fieldErrors: Record<string, string> = {};
  if (fullName.length < 2) fieldErrors.fullName = "Enter your name.";
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email.";
  if (password.length < 8) fieldErrors.password = "Use at least 8 characters.";
  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", fieldErrors }, { status: 422 });
  }

  const supabase = await createClient();
  const origin = new URL(request.url).origin;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${origin}/api/auth/callback`,
    },
  });

  if (error) {
    if (error.code === "user_already_exists") {
      return jsonError(409, "An account with this email already exists. Try signing in.");
    }
    if (error.code === "weak_password") {
      return NextResponse.json(
        { error: "Choose a stronger password.", fieldErrors: { password: error.message } },
        { status: 422 },
      );
    }
    console.error("Registration failed:", error);
    return jsonError(500, "Could not create your account. Please try again.");
  }

  // With email confirmation on, Supabase hides existing accounts by returning a user with no identities.
  if (data.user && data.user.identities?.length === 0) {
    return jsonError(409, "An account with this email already exists. Try signing in.");
  }

  // No session means the project requires email confirmation first.
  return NextResponse.json({ needsConfirmation: !data.session }, { status: 201 });
}
