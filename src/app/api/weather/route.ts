import { NextRequest, NextResponse } from "next/server";

const ALLOWED = new Set(["latitude", "longitude", "daily", "timezone", "start_date", "end_date", "forecast_days"]);

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  if ([...params.keys()].some((key) => !ALLOWED.has(key) || params.getAll(key).length !== 1)) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }
  const latitude = Number(params.get("latitude"));
  const longitude = Number(params.get("longitude"));
  if (!params.has("latitude") || !params.has("longitude") || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return NextResponse.json({ error: "Invalid location" }, { status: 400 });
  }
  try {
    const upstream = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, { signal: AbortSignal.timeout(18000), cache: "no-store" });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Weather service unavailable" }, { status: 502 });
  }
}
