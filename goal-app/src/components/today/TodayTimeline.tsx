"use client";
import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Calendar } from "lucide-react";
import { Goal, Task, CalendarEvent } from "@/types";
import { GOAL_COLOR_MAP } from "@/lib/goal-colors";
import { timeToMinutes, formatTime } from "@/lib/utils";
import { TaskCreateModal } from "@/components/tasks/TaskCreateModal";
import { useAppStore } from "@/lib/store";

const HOUR_HEIGHT = 64; // px per hour
const START_HOUR = 6;
const END_HOUR = 23;
const TOTAL_HOURS = END_HOUR - START_HOUR;

interface TodayTimelineProps {
  tasks: Task[];
  events: CalendarEvent[];
  goals: Goal[];
  selectedDate: string;
}

export function TodayTimeline({ tasks, events, goals, selectedDate }: TodayTimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [nowMinutes, setNowMinutes] = useState(0);
  const [showAddTask, setShowAddTask] = useState(false);
  const [clickedTime, setClickedTime] = useState("");
  const addTask = useAppStore((s) => s.addTask);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // scroll to current time on mount
    if (timelineRef.current) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const nowOffset = ((currentMinutes - START_HOUR * 60) / 60) * HOUR_HEIGHT;
      timelineRef.current.scrollTop = Math.max(0, nowOffset - 120);
    }
  }, []);

  const dayTasks = tasks.filter((t) => t.scheduledDate === selectedDate && t.scheduledStartTime);
  const dayEvents = events.filter(
    (e) => !e.isAllDay && (e.startDateTime.startsWith(selectedDate) || e.endDateTime.startsWith(selectedDate))
  );

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top + (timelineRef.current?.scrollTop ?? 0);
    const minutes = Math.round((y / HOUR_HEIGHT) * 60) + START_HOUR * 60;
    const h = Math.floor(minutes / 60).toString().padStart(2, "0");
    const m = Math.round((minutes % 60) / 15) * 15;
    setClickedTime(`${h}:${m.toString().padStart(2, "0")}`);
    setShowAddTask(true);
  };

  const handleAddTask = async (data: {
    goalId: string; title: string; durationMinutes: number;
    scheduledDate?: string; scheduledStartTime?: string;
  }) => {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, aiGenerated: false }),
    });
    const task = await res.json();
    addTask(task);
    setShowAddTask(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/60">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Today</p>
          <p className="text-base font-semibold text-white">
            {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
              weekday: "long", month: "long", day: "numeric",
            })}
          </p>
        </div>
        <button
          onClick={() => { setClickedTime("09:00"); setShowAddTask(true); }}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition-all"
        >
          <Plus size={12} />
          Add Task
        </button>
      </div>

      {/* Timeline */}
      <div ref={timelineRef} className="flex-1 overflow-y-auto relative" onClick={handleTimelineClick}>
        <div className="relative" style={{ height: `${TOTAL_HOURS * HOUR_HEIGHT}px` }}>
          {/* Hour rows */}
          {Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => {
            const hour = START_HOUR + i;
            return (
              <div
                key={hour}
                className="absolute left-0 right-0 border-t border-zinc-800/40 flex items-start"
                style={{ top: `${i * HOUR_HEIGHT}px` }}
              >
                <span className="text-[10px] text-zinc-600 font-mono w-12 text-right pr-3 -mt-2.5 select-none">
                  {hour.toString().padStart(2, "0")}:00
                </span>
              </div>
            );
          })}

          {/* Now indicator */}
          {nowMinutes >= START_HOUR * 60 && nowMinutes <= END_HOUR * 60 && (
            <div
              className="absolute left-0 right-0 z-30 flex items-center pointer-events-none"
              style={{ top: `${((nowMinutes - START_HOUR * 60) / 60) * HOUR_HEIGHT}px` }}
            >
              <div className="w-3 h-3 rounded-full bg-rose-500 ml-10 -ml-1.5 flex-shrink-0" />
              <div className="flex-1 h-px bg-rose-500/70" />
            </div>
          )}

          {/* Calendar events */}
          {dayEvents.map((event) => {
            const start = new Date(event.startDateTime);
            const end = new Date(event.endDateTime);
            const startMin = start.getHours() * 60 + start.getMinutes();
            const endMin = end.getHours() * 60 + end.getMinutes();
            const topPx = ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT;
            const heightPx = Math.max(24, ((endMin - startMin) / 60) * HOUR_HEIGHT);
            const linkedGoal = goals.find((g) => g.id === event.linkedGoalId);

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, scaleY: 0.8 }}
                animate={{ opacity: 1, scaleY: 1 }}
                className="absolute left-14 right-4 rounded-lg border border-dashed border-zinc-600 bg-zinc-800/40 p-2 overflow-hidden"
                style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                title={event.linkRationale}
              >
                <div className="flex items-center gap-1.5">
                  <Calendar size={10} className="text-zinc-500 flex-shrink-0" />
                  {linkedGoal && (
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: GOAL_COLOR_MAP[linkedGoal.color].ring }}
                    />
                  )}
                  <p className="text-[11px] text-zinc-400 truncate">{event.title}</p>
                </div>
                {heightPx > 36 && (
                  <p className="text-[10px] text-zinc-600 mt-0.5 font-mono">
                    {formatTime(event.startDateTime)} – {formatTime(event.endDateTime)}
                  </p>
                )}
              </motion.div>
            );
          })}

          {/* Task blocks */}
          {dayTasks.map((task) => {
            const goal = goals.find((g) => g.id === task.goalId);
            if (!goal) return null;
            const colors = GOAL_COLOR_MAP[goal.color];
            const startMin = timeToMinutes(task.scheduledStartTime!);
            const topPx = ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT;
            const heightPx = Math.max(28, (task.durationMinutes / 60) * HOUR_HEIGHT);

            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                className={`absolute left-14 right-4 rounded-xl bg-gradient-to-br ${colors.blockGradient} p-2.5 overflow-hidden cursor-pointer shadow-lg`}
                style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                onClick={(e) => {
                  e.stopPropagation();
                  // toggle status
                  const newStatus = task.status === "done" ? "todo" : "done";
                  fetch(`/api/tasks/${task.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: newStatus }),
                  });
                }}
              >
                <div className="flex items-start gap-2">
                  <div className={`w-4 h-4 rounded-full border-2 border-white/40 flex-shrink-0 mt-0.5 ${task.status === "done" ? "bg-white/60" : ""}`} />
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-semibold text-white leading-tight truncate ${task.status === "done" ? "line-through opacity-50" : ""}`}>
                      {task.title}
                    </p>
                    {heightPx > 44 && (
                      <p className="text-[10px] text-white/50 mt-0.5 font-mono">
                        {task.scheduledStartTime} · {task.durationMinutes}m
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <TaskCreateModal
        open={showAddTask}
        onClose={() => setShowAddTask(false)}
        goals={goals}
        defaultDate={selectedDate}
        defaultStartTime={clickedTime}
        onSave={handleAddTask}
      />
    </div>
  );
}
