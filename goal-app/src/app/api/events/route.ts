import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/storage";
import { CalendarEvent } from "@/types";
import { nanoid } from "nanoid";

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.events);
}

export async function POST(req: Request) {
  const db = readDB();
  const body = await req.json();

  // Supports batch import (array) or single event
  const incoming: CalendarEvent[] = Array.isArray(body) ? body : [body];
  const stamped = incoming.map((e) => ({ ...e, id: e.id || nanoid() }));
  db.events.push(...stamped);
  writeDB(db);
  return NextResponse.json(stamped, { status: 201 });
}

export async function PUT(req: Request) {
  const db = readDB();
  const patch = await req.json();
  const idx = db.events.findIndex((e) => e.id === patch.id);
  if (idx !== -1) {
    db.events[idx] = { ...db.events[idx], ...patch };
    writeDB(db);
    return NextResponse.json(db.events[idx]);
  }
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
