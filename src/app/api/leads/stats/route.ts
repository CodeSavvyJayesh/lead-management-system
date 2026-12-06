import { NextResponse } from "next/server";
import { getAuthContext, jsonError, serverError } from "@/lib/api";
import { getLeadStats } from "@/lib/leads";

// GET /api/leads/stats
export async function GET() {
  const { supabase, user } = await getAuthContext();
  if (!user) return jsonError(401, "Sign in to continue.");

  try {
    return NextResponse.json(await getLeadStats(supabase));
  } catch (err) {
    return serverError(err);
  }
}
