import { NextResponse } from "next/server";

/** Liveness probe for orchestrators / load balancers */
export function GET() {
  return NextResponse.json({ ok: true, service: "online-shopping-store" });
}
