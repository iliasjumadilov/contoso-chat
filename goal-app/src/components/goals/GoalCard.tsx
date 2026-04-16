"use client";
import { motion } from "framer-motion";
import { Goal } from "@/types";
import { GOAL_COLOR_MAP } from "@/lib/goal-colors";
import { cn } from "@/lib/utils";
import { daysUntil } from "@/lib/utils";
import { GoalProgressRing } from "./GoalProgressRing";

interface GoalCardProps {
  goal: Goal;
  isActive: boolean;
  onClick: () => void;
}

export function GoalCard({ goal, isActive, onClick }: GoalCardProps) {
  const colors = GOAL_COLOR_MAP[goal.color];
  const days = daysUntil(goal.targetDate);

  return (
    <motion.button
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-xl p-3 transition-all duration-200 relative overflow-hidden",
        "border-l-4",
        colors.border,
        isActive ? "bg-zinc-800/80" : "bg-zinc-900/60 hover:bg-zinc-800/50"
      )}
    >
      {/* gradient shimmer */}
      <div
        className={cn("absolute inset-0 bg-gradient-to-r opacity-60", colors.gradient)}
        aria-hidden
      />

      <div className="relative flex items-center gap-3">
        {/* Progress ring */}
        <div className="relative flex-shrink-0">
          <GoalProgressRing
            percent={goal.progressPercent}
            color={colors.ring}
            size={44}
            strokeWidth={3.5}
          />
          <span
            className="absolute inset-0 flex items-center justify-center text-[10px] font-bold tabular-nums"
            style={{ color: colors.ring }}
          >
            {goal.progressPercent}%
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate leading-tight">
            {goal.title}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1 rounded-full bg-zinc-700/60 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: colors.ring }}
                initial={{ width: 0 }}
                animate={{ width: `${goal.progressPercent}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              />
            </div>
            <span
              className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full flex-shrink-0", colors.badge)}
            >
              {days > 0 ? `${days}d` : days === 0 ? "today" : "overdue"}
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}
