"use client";
import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { GoalList } from "@/components/goals/GoalList";
import { TodayTimeline } from "@/components/today/TodayTimeline";
import { CoachPanel } from "@/components/coach/CoachPanel";
import { MiniCalendar } from "@/components/calendar/MiniCalendar";
import { ICalImporter } from "@/components/calendar/ICalImporter";

export default function DashboardPage() {
  const hydrate = useAppStore((s) => s.hydrate);
  const isHydrated = useAppStore((s) => s.isHydrated);
  const goals = useAppStore((s) => s.goals);
  const tasks = useAppStore((s) => s.tasks);
  const events = useAppStore((s) => s.events);
  const selectedDate = useAppStore((s) => s.selectedDate);
  const setSelectedDate = useAppStore((s) => s.setSelectedDate);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isHydrated) return;
    Promise.all([
      fetch("/api/goals").then((r) => r.json()),
      fetch("/api/tasks").then((r) => r.json()),
      fetch("/api/events").then((r) => r.json()),
    ]).then(([fetchedGoals, fetchedTasks, fetchedEvents]) => {
      hydrate({
        goals: fetchedGoals,
        tasks: fetchedTasks,
        events: fetchedEvents,
        links: [],
        messages: [],
      });
    });
  }, []);

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      {/* Left Panel – Goals */}
      <div className="w-72 flex-shrink-0 border-r border-zinc-800/60 bg-zinc-950 flex flex-col overflow-hidden">
        <GoalList />
      </div>

      {/* Center Panel – Today Timeline */}
      <div className="flex-1 min-w-0 border-r border-zinc-800/60 bg-zinc-950/80 flex flex-col overflow-hidden">
        <TodayTimeline
          tasks={tasks}
          events={events}
          goals={goals}
          selectedDate={selectedDate}
        />
      </div>

      {/* Right Panel – AI Coach + Calendar */}
      <div className="w-80 flex-shrink-0 bg-zinc-950 flex flex-col overflow-hidden">
        {/* AI Coach takes flexible space */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <CoachPanel />
        </div>

        {/* Mini Calendar pinned to bottom */}
        <div className="flex-shrink-0 border-t border-zinc-800/60">
          <MiniCalendar
            selectedDate={selectedDate}
            events={events}
            tasks={tasks}
            goals={goals}
            onDateSelect={setSelectedDate}
          />
          <ICalImporter />
        </div>
      </div>
    </div>
  );
}
