import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/storage";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const db = readDB();
  const goal = db.goals.find((g) => g.id === params.id);
  if (!goal) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(goal);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const db = readDB();
  const idx = db.goals.findIndex((g) => g.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const patch = await req.json();
  db.goals[idx] = { ...db.goals[idx], ...patch, updatedAt: new Date().toISOString() };
  writeDB(db);
  return NextResponse.json(db.goals[idx]);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const db = readDB();
  const idx = db.goals.findIndex((g) => g.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
  db.goals[idx] = { ...db.goals[idx], isArchived: true, updatedAt: new Date().toISOString() };
  writeDB(db);
  return NextResponse.json({ ok: true });
}
