import Anthropic from "@anthropic-ai/sdk";
import { Goal, Task, CalendarEvent } from "@/types";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export function buildSystemPrompt(
  goals: Goal[],
  tasks: Task[],
  events?: CalendarEvent[]
): string {
  const activeGoals = goals.filter((g) => !g.isArchived);
  const pendingTasks = tasks.filter((t) => t.status !== "done").slice(0, 20);
  const upcomingEvents = (events ?? []).slice(0, 10);

  return `You are a personal goal and productivity coach. You help users refine their goals, break them into concrete time-boxed tasks, suggest optimal time blocks, and connect calendar events to their goals.

Be concise, warm, and action-oriented. Always lead with insight, end with a concrete action.

USER'S CURRENT GOALS:
${activeGoals.length === 0 ? "No goals yet." : activeGoals.map((g) =>
  `- [${g.id}] "${g.title}" — ${g.progressPercent}% complete, target: ${g.targetDate} (${g.durationDays}d)`
).join("\n")}

PENDING TASKS (next 20):
${pendingTasks.length === 0 ? "No pending tasks." : pendingTasks.map((t) =>
  `- [${t.id}] "${t.title}" (${t.durationMinutes}min, goal: ${t.goalId}, date: ${t.scheduledDate ?? "unscheduled"})`
).join("\n")}

${upcomingEvents.length > 0 ? `UPCOMING CALENDAR EVENTS:
${upcomingEvents.map((e) =>
  `- "${e.title}" on ${e.startDateTime}`
).join("\n")}` : ""}

When suggesting actions, output a JSON block at the END of your response using this exact format:

<actions>
[
  {
    "type": "create_task",
    "label": "Short human-readable description",
    "payload": {
      "goalId": "goal-id-here",
      "title": "Task title",
      "durationMinutes": 30,
      "scheduledDate": "2025-04-16",
      "scheduledStartTime": "09:00"
    }
  }
]
</actions>

Action types:
- "create_task": payload needs goalId, title, durationMinutes (scheduledDate + scheduledStartTime optional)
- "update_goal": payload needs goalId, and fields to update (progressPercent, description, etc.)
- "schedule_block": payload needs taskId, scheduledDate, scheduledStartTime
- "link_event": payload needs eventId, goalId, rationale, beforeActions[], duringActions[], afterActions[]

Only include <actions> when you have specific, immediately actionable suggestions.`;
}
