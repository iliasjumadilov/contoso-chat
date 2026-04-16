export type GoalColor = "violet" | "emerald" | "amber" | "rose" | "sky" | "orange" | "teal";

export interface Goal {
  id: string;
  title: string;
  description?: string;
  color: GoalColor;
  targetDate: string;
  durationDays: number;
  progressPercent: number;
  createdAt: string;
  updatedAt: string;
  taskIds: string[];
  isArchived: boolean;
}

export type TaskStatus = "todo" | "in_progress" | "done" | "skipped";
export type RecurrencePattern = "none" | "daily" | "weekly" | "custom";

export interface Task {
  id: string;
  goalId: string;
  title: string;
  notes?: string;
  status: TaskStatus;
  durationMinutes: number;
  scheduledDate?: string;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  recurrence: RecurrencePattern;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  aiGenerated: boolean;
}

export type EventSource = "manual" | "ical_import";

export interface CalendarEvent {
  id: string;
  title: string;
  startDateTime: string;
  endDateTime: string;
  location?: string;
  description?: string;
  source: EventSource;
  linkedGoalId?: string;
  linkRationale?: string;
  isAllDay: boolean;
}

export interface GoalEventLink {
  id: string;
  goalId: string;
  eventId: string;
  suggestedBy: "ai" | "user";
  beforeActions: string[];
  duringActions: string[];
  afterActions: string[];
  rationale: string;
  createdAt: string;
}

export type MessageRole = "user" | "assistant";

export interface AISuggestion {
  type: "create_task" | "update_goal" | "schedule_block" | "link_event";
  payload: Record<string, unknown>;
  label: string;
}

export interface CoachMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  attachedGoalId?: string;
  suggestions?: AISuggestion[];
}

export interface AppDB {
  goals: Goal[];
  tasks: Task[];
  events: CalendarEvent[];
  links: GoalEventLink[];
  messages: CoachMessage[];
}
