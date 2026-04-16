import { CalendarEvent } from "@/types";

// Simple iCal parser without external dependencies
export function parseICalText(icsContent: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const lines = icsContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const blocks = lines.split("BEGIN:VEVENT");

  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i];
    const get = (key: string): string => {
      const regex = new RegExp(`^${key}[;:][^\n]*`, "m");
      const match = block.match(regex);
      if (!match) return "";
      return match[0].replace(/^[^:]+:/, "").trim();
    };

    const summary = get("SUMMARY");
    const dtstart = get("DTSTART");
    const dtend = get("DTEND");

    if (!summary || !dtstart) continue;

    const isAllDay = !dtstart.includes("T");
    const startDateTime = parseICalDate(dtstart);
    const endDateTime = dtend ? parseICalDate(dtend) : startDateTime;

    events.push({
      id: `ical-${Date.now()}-${i}`,
      title: summary.replace(/\\n/g, " ").replace(/\\,/g, ","),
      startDateTime,
      endDateTime,
      location: get("LOCATION") || undefined,
      description: get("DESCRIPTION") || undefined,
      source: "ical_import",
      isAllDay,
    });
  }

  return events;
}

function parseICalDate(dt: string): string {
  // YYYYMMDDTHHMMSSZ or YYYYMMDD
  if (dt.includes("T")) {
    const y = dt.slice(0, 4);
    const mo = dt.slice(4, 6);
    const d = dt.slice(6, 8);
    const h = dt.slice(9, 11);
    const m = dt.slice(11, 13);
    const s = dt.slice(13, 15);
    return `${y}-${mo}-${d}T${h}:${m}:${s}Z`;
  }
  const y = dt.slice(0, 4);
  const mo = dt.slice(4, 6);
  const d = dt.slice(6, 8);
  return `${y}-${mo}-${d}T00:00:00Z`;
}
