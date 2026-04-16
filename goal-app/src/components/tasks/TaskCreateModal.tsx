"use client";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Goal } from "@/types";
import { GOAL_COLOR_MAP } from "@/lib/goal-colors";
import { todayISO } from "@/lib/utils";
import { cn } from "@/lib/utils";

const DURATIONS = [15, 30, 45, 60, 90, 120];

interface TaskCreateModalProps {
  open: boolean;
  onClose: () => void;
  goals: Goal[];
  defaultGoalId?: string;
  defaultDate?: string;
  defaultStartTime?: string;
  onSave: (data: {
    goalId: string;
    title: string;
    durationMinutes: number;
    scheduledDate?: string;
    scheduledStartTime?: string;
  }) => void;
}

export function TaskCreateModal({
  open, onClose, goals, defaultGoalId, defaultDate, defaultStartTime, onSave,
}: TaskCreateModalProps) {
  const [title, setTitle] = useState("");
  const [goalId, setGoalId] = useState(defaultGoalId ?? goals[0]?.id ?? "");
  const [duration, setDuration] = useState(30);
  const [date, setDate] = useState(defaultDate ?? todayISO());
  const [startTime, setStartTime] = useState(defaultStartTime ?? "09:00");

  const selectedGoal = goals.find((g) => g.id === goalId);

  const handleSave = () => {
    if (!title.trim() || !goalId) return;
    onSave({
      goalId,
      title: title.trim(),
      durationMinutes: duration,
      scheduledDate: date || undefined,
      scheduledStartTime: startTime || undefined,
    });
    setTitle("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="Add Task">
      <div className="space-y-4">
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          placeholder="What needs to get done?"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-500"
        />

        {goals.length > 0 && (
          <div>
            <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Goal</p>
            <div className="flex flex-wrap gap-2">
              {goals.filter((g) => !g.isArchived).map((g) => {
                const colors = GOAL_COLOR_MAP[g.color];
                return (
                  <button
                    key={g.id}
                    onClick={() => setGoalId(g.id)}
                    className={cn(
                      "text-xs px-3 py-1.5 rounded-full border transition-all",
                      g.id === goalId
                        ? `${colors.badge} border-transparent`
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-600"
                    )}
                  >
                    {g.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Duration</p>
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={cn(
                  "text-xs px-3 py-1.5 rounded-lg transition-all border",
                  duration === d
                    ? "bg-white text-zinc-900 border-transparent"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-600"
                )}
              >
                {d < 60 ? `${d}m` : `${d / 60}h`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Date</p>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-zinc-500"
            />
          </div>
          <div>
            <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Start Time</p>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-zinc-500"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button
            className="flex-1"
            style={selectedGoal ? { backgroundColor: GOAL_COLOR_MAP[selectedGoal.color].ring, color: "white" } : {}}
            onClick={handleSave}
            disabled={!title.trim() || !goalId}
          >
            Add Task
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
