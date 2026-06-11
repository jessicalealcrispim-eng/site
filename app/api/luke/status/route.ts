import { NextResponse } from "next/server";
import { requireUser, unauthorized, lukeFetch } from "@/lib/luke";

export async function GET() {
  const user = await requireUser();
  if (!user) return unauthorized();

  try {
    const res = await lukeFetch("/status");
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 502 });
  }
}
