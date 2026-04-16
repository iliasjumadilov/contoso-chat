"use client";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GoalColor } from "@/types";
import { GOAL_COLOR_MAP, GOAL_COLORS } from "@/lib/goal-colors";
import { cn } from "@/lib/utils";

interface GoalCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description?: string;
    color: GoalColor;
    targetDate: string;
    durationDays: number;
  }) => void;
}

export function GoalCreateModal({ open, onClose, onSave }: GoalCreateModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<GoalColor>("violet");
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().split("T")[0];
  });

  const handleSave = () => {
    if (!title.trim()) return;
    const start = new Date();
    const end = new Date(targetDate);
    const durationDays = Math.max(
      1,
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    );
    onSave({ title: title.trim(), description: description.trim() || undefined, color, targetDate, durationDays });
    setTitle("");
    setDescription("");
    setColor("violet");
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="New Goal">
      <div className="space-y-4">
        <div>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="What do you want to achieve?"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-500"
          />
        </div>

        <div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Why does this matter? (optional)"
            rows={2}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-500 resize-none"
          />
        </div>

        <div>
          <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Color</p>
          <div className="flex gap-2 flex-wrap">
            {GOAL_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={cn(
                  "w-8 h-8 rounded-full transition-all duration-150 ring-offset-2 ring-offset-zinc-900",
                  color === c ? "ring-2 ring-white scale-110" : "hover:scale-110"
                )}
                style={{ backgroundColor: GOAL_COLOR_MAP[c].ring }}
                title={c}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Target Date</p>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-zinc-500"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button
            className="flex-1"
            style={{ backgroundColor: GOAL_COLOR_MAP[color].ring, color: "white" }}
            onClick={handleSave}
            disabled={!title.trim()}
          >
            Create Goal
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
