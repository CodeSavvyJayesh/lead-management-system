import "server-only";
import { NextResponse } from "next/server";
import { createClient } from "./supabase/server";
import { DataError } from "./leads";
import type { ApiError, FieldErrors } from "./types";

export function jsonError(status: number, error: string, fieldErrors?: FieldErrors) {
  const body: ApiError = fieldErrors ? { error, fieldErrors } : { error };
  return NextResponse.json(body, { status });
}

/** Parses a JSON body; returns undefined if the body is missing or malformed. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

/**
 * Supabase client + verified user for a Route Handler.
 * getUser() validates the token with Supabase rather than trusting the cookie.
 */
export async function getAuthContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

/** Logs the real cause server-side and returns a generic 500 to the client. */
export function serverError(err: unknown) {
  console.error(err instanceof DataError ? `${err.message}:` : "Unexpected error:", err instanceof DataError ? err.cause : err);
  return jsonError(500, "Something went wrong on our side. Please try again.");
}
