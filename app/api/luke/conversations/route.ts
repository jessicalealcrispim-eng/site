import { NextRequest, NextResponse } from "next/server";
import { requireUser, unauthorized, lukeFetch } from "@/lib/luke";

export async function GET(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limit = request.nextUrl.searchParams.get("limit") || "50";

  try {
    const res = await lukeFetch(`/conversations?limit=${encodeURIComponent(limit)}`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 502 });
  }
}
