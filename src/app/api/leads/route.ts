import { NextResponse, type NextRequest } from "next/server";
import { getAuthContext, jsonError, readJson, serverError } from "@/lib/api";
import { createLead, listLeads } from "@/lib/leads";
import { parseLeadListQuery, validateLeadInput } from "@/lib/validation";

// GET /api/leads?q=&status=&sort=newest|oldest&page=
export async function GET(request: NextRequest) {
  const { supabase, user } = await getAuthContext();
  if (!user) return jsonError(401, "Sign in to continue.");

  try {
    const query = parseLeadListQuery(request.nextUrl.searchParams);
    return NextResponse.json(await listLeads(supabase, query));
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/leads
export async function POST(request: Request) {
  const { supabase, user } = await getAuthContext();
  if (!user) return jsonError(401, "Sign in to continue.");

  const body = await readJson(request);
  if (body === undefined) return jsonError(400, "Request body must be JSON.");

  const result = validateLeadInput(body);
  if (!result.ok) return jsonError(422, "Please fix the highlighted fields.", result.errors);

  try {
    const lead = await createLead(supabase, result.data);
    return NextResponse.json(lead, { status: 201, headers: { Location: `/api/leads/${lead.id}` } });
  } catch (err) {
    return serverError(err);
  }
}
