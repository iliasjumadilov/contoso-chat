import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/storage";
import { Task } from "@/types";
import { nanoid } from "nanoid";

export async function GET(req: Request) {
  const db = readDB();
  const { searchParams } = new URL(req.url);
  const goalId = searchParams.get("goalId");
  const tasks = goalId ? db.tasks.filter((t) => t.goalId === goalId) : db.tasks;
  return NextResponse.json(tasks);
}

export async function POST(req: Request) {
  const db = readDB();
  const body = await req.json();
  const now = new Date().toISOString();
  const task: Task = {
    id: nanoid(),
    goalId: body.goalId,
    title: body.title,
    notes: body.notes,
    status: "todo",
    durationMinutes: body.durationMinutes ?? 30,
    scheduledDate: body.scheduledDate,
    scheduledStartTime: body.scheduledStartTime,
    scheduledEndTime: body.scheduledEndTime,
    recurrence: body.recurrence ?? "none",
    aiGenerated: body.aiGenerated ?? false,
    createdAt: now,
    updatedAt: now,
  };
  db.tasks.push(task);
  // update goal taskIds
  const goalIdx = db.goals.findIndex((g) => g.id === task.goalId);
  if (goalIdx !== -1) {
    db.goals[goalIdx].taskIds.push(task.id);
  }
  writeDB(db);
  return NextResponse.json(task, { status: 201 });
}
