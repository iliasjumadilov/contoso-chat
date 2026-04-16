import { CalendarEvent, Task } from "@/types";
import { timeToMinutes } from "@/lib/utils";

interface TimeSlot {
  startTime: string;
  endTime: string;
  startMinutes: number;
  durationMinutes: number;
}

export function findFreeSlots(
  events: CalendarEvent[],
  tasks: Task[],
  targetDate: string,
  durationMinutes: number,
  workingHours = { start: 7, end: 22 }
): TimeSlot[] {
  const dayEvents = events.filter((e) => {
    if (e.isAllDay) return false;
    return e.startDateTime.startsWith(targetDate) || e.endDateTime.startsWith(targetDate);
  });

  const dayTasks = tasks.filter(
    (t) => t.scheduledDate === targetDate && t.scheduledStartTime
  );

  const occupied: Array<{ start: number; end: number }> = [];

  for (const e of dayEvents) {
    const s = new Date(e.startDateTime);
    const en = new Date(e.endDateTime);
    occupied.push({
      start: s.getHours() * 60 + s.getMinutes(),
      end: en.getHours() * 60 + en.getMinutes(),
    });
  }

  for (const t of dayTasks) {
    const start = timeToMinutes(t.scheduledStartTime!);
    occupied.push({ start, end: start + t.durationMinutes });
  }

  occupied.sort((a, b) => a.start - b.start);

  const slots: TimeSlot[] = [];
  let cursor = workingHours.start * 60;
  const end = workingHours.end * 60;

  for (const block of occupied) {
    if (block.start > cursor + durationMinutes - 1) {
      const available = block.start - cursor;
      if (available >= durationMinutes) {
        slots.push(formatSlot(cursor, durationMinutes));
      }
    }
    cursor = Math.max(cursor, block.end);
  }

  if (end - cursor >= durationMinutes) {
    slots.push(formatSlot(cursor, durationMinutes));
  }

  return slots.slice(0, 5);
}

function formatSlot(startMinutes: number, durationMinutes: number): TimeSlot {
  const h = Math.floor(startMinutes / 60).toString().padStart(2, "0");
  const m = (startMinutes % 60).toString().padStart(2, "0");
  const endMin = startMinutes + durationMinutes;
  const eh = Math.floor(endMin / 60).toString().padStart(2, "0");
  const em = (endMin % 60).toString().padStart(2, "0");
  return {
    startTime: `${h}:${m}`,
    endTime: `${eh}:${em}`,
    startMinutes,
    durationMinutes,
  };
}
