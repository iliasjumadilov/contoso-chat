import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/storage";
import { Goal } from "@/types";
import { nanoid } from "nanoid";

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.goals);
}

export async function POST(req: Request) {
  const db = readDB();
  const body = await req.json();
  const now = new Date().toISOString();
  const goal: Goal = {
    id: nanoid(),
    title: body.title,
    description: body.description,
    color: body.color ?? "violet",
    targetDate: body.targetDate,
    durationDays: body.durationDays ?? 90,
    progressPercent: body.progressPercent ?? 0,
    taskIds: [],
    isArchived: false,
    createdAt: now,
    updatedAt: now,
  };
  db.goals.push(goal);
  writeDB(db);
  return NextResponse.json(goal, { status: 201 });
}
