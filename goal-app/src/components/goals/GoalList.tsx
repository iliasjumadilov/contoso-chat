"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Target } from "lucide-react";
import { GoalColor } from "@/types";
import { GoalCard } from "./GoalCard";
import { GoalCreateModal } from "./GoalCreateModal";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function GoalList() {
  const [showCreate, setShowCreate] = useState(false);
  const goals = useAppStore((s) => s.goals.filter((g) => !g.isArchived));
  const activeGoalId = useAppStore((s) => s.activeGoalId);
  const setActiveGoal = useAppStore((s) => s.setActiveGoal);
  const addGoal = useAppStore((s) => s.addGoal);

  const handleCreate = async (data: {
    title: string; description?: string; color: GoalColor;
    targetDate: string; durationDays: number;
  }) => {
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const goal = await res.json();
    addGoal(goal);
    setActiveGoal(goal.id);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <Target size={16} className="text-zinc-500" />
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Goals</span>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-4">
        {goals.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center mb-3">
              <Target size={20} className="text-zinc-600" />
            </div>
            <p className="text-sm text-zinc-500">No goals yet</p>
            <button
              onClick={() => setShowCreate(true)}
              className="mt-3 text-xs text-zinc-400 hover:text-white transition-colors"
            >
              + Create your first goal
            </button>
          </motion.div>
        ) : (
          <>
            {goals.map((goal, i) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.25 }}
              >
                <GoalCard
                  goal={goal}
                  isActive={goal.id === activeGoalId}
                  onClick={() => setActiveGoal(goal.id === activeGoalId ? null : goal.id)}
                />
              </motion.div>
            ))}
            <button
              onClick={() => setShowCreate(true)}
              className={cn(
                "w-full text-left rounded-xl p-3 border border-dashed border-zinc-800",
                "text-xs text-zinc-600 hover:text-zinc-400 hover:border-zinc-700 transition-all",
                "flex items-center gap-2"
              )}
            >
              <Plus size={12} />
              Create a new goal
            </button>
          </>
        )}
      </div>

      <GoalCreateModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSave={handleCreate}
      />
    </div>
  );
}
