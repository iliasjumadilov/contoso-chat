"use client";
import { create } from "zustand";
import {
  Goal, Task, CalendarEvent, GoalEventLink, CoachMessage, AISuggestion,
} from "@/types";
import { todayISO } from "@/lib/utils";

interface AppStore {
  goals: Goal[];
  tasks: Task[];
  events: CalendarEvent[];
  links: GoalEventLink[];
  messages: CoachMessage[];
  activeGoalId: string | null;
  selectedDate: string;
  isHydrated: boolean;

  // Hydration
  hydrate: (data: {
    goals: Goal[]; tasks: Task[]; events: CalendarEvent[];
    links: GoalEventLink[]; messages: CoachMessage[];
  }) => void;

  // Goals
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  archiveGoal: (id: string) => void;

  // Tasks
  addTask: (task: Task) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Events
  importEvents: (events: CalendarEvent[]) => void;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => void;

  // Links
  addLink: (link: GoalEventLink) => void;

  // Coach messages
  addMessage: (msg: CoachMessage) => void;
  appendToLastMessage: (delta: string, suggestions?: AISuggestion[]) => void;

  // UI
  setActiveGoal: (id: string | null) => void;
  setSelectedDate: (date: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  goals: [],
  tasks: [],
  events: [],
  links: [],
  messages: [],
  activeGoalId: null,
  selectedDate: todayISO(),
  isHydrated: false,

  hydrate: (data) => set({ ...data, isHydrated: true }),

  addGoal: (goal) => set((s) => ({ goals: [...s.goals, goal] })),
  updateGoal: (id, patch) =>
    set((s) => ({
      goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    })),
  archiveGoal: (id) =>
    set((s) => ({
      goals: s.goals.map((g) =>
        g.id === id ? { ...g, isArchived: true } : g
      ),
    })),

  addTask: (task) =>
    set((s) => {
      const goals = s.goals.map((g) =>
        g.id === task.goalId
          ? { ...g, taskIds: [...g.taskIds, task.id] }
          : g
      );
      return { tasks: [...s.tasks, task], goals };
    }),
  updateTask: (id, patch) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    })),
  deleteTask: (id) =>
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

  importEvents: (events) =>
    set((s) => ({ events: [...s.events, ...events] })),
  updateEvent: (id, patch) =>
    set((s) => ({
      events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    })),

  addLink: (link) => set((s) => ({ links: [...s.links, link] })),

  addMessage: (msg) =>
    set((s) => ({ messages: [...s.messages, msg] })),
  appendToLastMessage: (delta, suggestions) =>
    set((s) => {
      const msgs = [...s.messages];
      if (msgs.length === 0) return {};
      const last = { ...msgs[msgs.length - 1] };
      last.content += delta;
      if (suggestions) last.suggestions = suggestions;
      msgs[msgs.length - 1] = last;
      return { messages: msgs };
    }),

  setActiveGoal: (id) => set({ activeGoalId: id }),
  setSelectedDate: (date) => set({ selectedDate: date }),
}));
