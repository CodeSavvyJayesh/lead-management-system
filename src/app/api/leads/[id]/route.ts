import { NextResponse } from "next/server";
import { getAuthContext, jsonError, readJson, serverError } from "@/lib/api";
import { deleteLead, getLead, updateLead } from "@/lib/leads";
import { validateLeadInput } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

const NOT_FOUND = "Lead not found.";

// GET /api/leads/:id
export async function GET(_request: Request, { params }: Context) {
  const { supabase, user } = await getAuthContext();
  if (!user) return jsonError(401, "Sign in to continue.");
  const { id } = await params;

  try {
    const lead = await getLead(supabase, id);
    return lead ? NextResponse.json(lead) : jsonError(404, NOT_FOUND);
  } catch (err) {
    return serverError(err);
  }
}

// PUT /api/leads/:id — full replacement of editable fields
export async function PUT(request: Request, { params }: Context) {
  const { supabase, user } = await getAuthContext();
  if (!user) return jsonError(401, "Sign in to continue.");
  const { id } = await params;

  const body = await readJson(request);
  if (body === undefined) return jsonError(400, "Request body must be JSON.");

  const result = validateLeadInput(body);
  if (!result.ok) return jsonError(422, "Please fix the highlighted fields.", result.errors);

  try {
    const lead = await updateLead(supabase, id, result.data);
    return lead ? NextResponse.json(lead) : jsonError(404, NOT_FOUND);
  } catch (err) {
    return serverError(err);
  }
}

// DELETE /api/leads/:id
export async function DELETE(_request: Request, { params }: Context) {
  const { supabase, user } = await getAuthContext();
  if (!user) return jsonError(401, "Sign in to continue.");
  const { id } = await params;

  try {
    const deleted = await deleteLead(supabase, id);
    return deleted ? new NextResponse(null, { status: 204 }) : jsonError(404, NOT_FOUND);
  } catch (err) {
    return serverError(err);
  }
}
