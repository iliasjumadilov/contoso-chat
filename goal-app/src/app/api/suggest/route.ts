import { NextResponse } from "next/server";
import { readDB } from "@/lib/storage";
import { findFreeSlots } from "@/lib/time-slots";

export async function POST(req: Request) {
  const { targetDate, durationMinutes } = await req.json();
  const db = readDB();
  const slots = findFreeSlots(db.events, db.tasks, targetDate, durationMinutes ?? 30);
  return NextResponse.json({ slots });
}
