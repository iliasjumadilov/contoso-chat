import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/storage";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const db = readDB();
  const idx = db.tasks.findIndex((t) => t.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const patch = await req.json();
  db.tasks[idx] = { ...db.tasks[idx], ...patch, updatedAt: new Date().toISOString() };
  writeDB(db);
  return NextResponse.json(db.tasks[idx]);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const db = readDB();
  db.tasks = db.tasks.filter((t) => t.id !== params.id);
  writeDB(db);
  return NextResponse.json({ ok: true });
}
