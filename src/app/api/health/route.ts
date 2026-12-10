import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "kartikey-physio-clinic",
    timestamp: new Date().toISOString()
  });
}
