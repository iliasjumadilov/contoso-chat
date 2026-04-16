"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CalendarEvent, Task, Goal } from "@/types";
import { GOAL_COLOR_MAP } from "@/lib/goal-colors";
import { cn } from "@/lib/utils";

interface MiniCalendarProps {
  selectedDate: string;
  events: CalendarEvent[];
  tasks: Task[];
  goals: Goal[];
  onDateSelect: (date: string) => void;
}

export function MiniCalendar({ selectedDate, events, tasks, goals, onDateSelect }: MiniCalendarProps) {
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date(selectedDate + "T12:00:00");
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(viewDate.year, viewDate.month);
  const firstDay = getFirstDayOfMonth(viewDate.year, viewDate.month);

  const prevMonth = () => {
    setViewDate((v) => {
      if (v.month === 0) return { year: v.year - 1, month: 11 };
      return { year: v.year, month: v.month - 1 };
    });
  };
  const nextMonth = () => {
    setViewDate((v) => {
      if (v.month === 11) return { year: v.year + 1, month: 0 };
      return { year: v.year, month: v.month + 1 };
    });
  };

  const monthName = new Date(viewDate.year, viewDate.month).toLocaleDateString("en-US", {
    month: "long",
  });

  const getDotsForDate = (dateStr: string) => {
    const evColors = events
      .filter((e) => e.startDateTime.startsWith(dateStr))
      .map((e) => {
        const goal = goals.find((g) => g.id === e.linkedGoalId);
        return goal ? GOAL_COLOR_MAP[goal.color].ring : "#52525b";
      });

    const taskColors = tasks
      .filter((t) => t.scheduledDate === dateStr)
      .map((t) => {
        const goal = goals.find((g) => g.id === t.goalId);
        return goal ? GOAL_COLOR_MAP[goal.color].ring : "#52525b";
      });

    return Array.from(new Set([...evColors, ...taskColors])).slice(0, 3);
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="px-3 py-3">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-white transition-colors rounded">
          <ChevronLeft size={14} />
        </button>
        <span className="text-xs font-semibold text-zinc-300">
          {monthName} {viewDate.year}
        </span>
        <button onClick={nextMonth} className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-white transition-colors rounded">
          <ChevronRight size={14} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px mb-1">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="text-center text-[9px] text-zinc-600 font-medium py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px">
        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateStr = `${viewDate.year}-${String(viewDate.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isSelected = dateStr === selectedDate;
          const isToday = dateStr === today;
          const dots = getDotsForDate(dateStr);

          return (
            <motion.button
              key={day}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onDateSelect(dateStr)}
              className={cn(
                "relative flex flex-col items-center justify-center w-full aspect-square rounded-lg text-[11px] font-medium transition-all",
                isSelected
                  ? "bg-white text-zinc-900"
                  : isToday
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              )}
            >
              {day}
              {dots.length > 0 && (
                <div className="absolute bottom-0.5 flex gap-0.5">
                  {dots.map((color, di) => (
                    <div
                      key={di}
                      className="w-1 h-1 rounded-full"
                      style={{ backgroundColor: isSelected ? "#18181b" : color }}
                    />
                  ))}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
