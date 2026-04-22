import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  const key = process.env.NEXT_PUBLIC_GOOGLE_PLACES_KEY;

  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=5000&type=restaurant&key=${key}`;

  const res = await fetch(url);
  const data = await res.json();

  return NextResponse.json(data);
}