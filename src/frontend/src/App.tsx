import { Toaster } from "@/components/ui/sonner";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────
type EventColor = "blue" | "green" | "purple" | "orange" | "pink";

interface CalEvent {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM 24hr
  endTime: string; // HH:MM 24hr
  location?: string;
  color: EventColor;
  conflictsWith: number[];
}

type SortMode = "startTime" | "duration";

// ─── Constants ────────────────────────────────────────────────────────────────
const COLOR_MAP: Record<EventColor, string> = {
  blue: "#3b82f6",
  green: "#22c55e",
  purple: "#a855f7",
  orange: "#f97316",
  pink: "#ec4899",
};

const COLOR_BG_MAP: Record<EventColor, string> = {
  blue: "rgba(59,130,246,0.08)",
  green: "rgba(34,197,94,0.08)",
  purple: "rgba(168,85,247,0.08)",
  orange: "rgba(249,115,22,0.08)",
  pink: "rgba(236,72,153,0.08)",
};

const INITIAL_EVENTS_RAW: Omit<CalEvent, "conflictsWith">[] = [
  {
    id: 1,
    title: "Team Standup",
    date: "2025-07-14",
    startTime: "09:00",
    endTime: "09:30",
    location: "Conference Room A",
    color: "blue",
  },
  {
    id: 2,
    title: "Design Review",
    date: "2025-07-14",
    startTime: "09:15",
    endTime: "10:30",
    location: "Zoom",
    color: "purple",
  },
  {
    id: 3,
    title: "Client Call",
    date: "2025-07-14",
    startTime: "11:00",
    endTime: "12:00",
    location: "Phone",
    color: "green",
  },
  {
    id: 4,
    title: "Lunch & Learn",
    date: "2025-07-14",
    startTime: "11:45",
    endTime: "13:00",
    location: "Cafeteria",
    color: "orange",
  },
  {
    id: 5,
    title: "Sprint Planning",
    date: "2025-07-14",
    startTime: "14:00",
    endTime: "16:00",
    location: "Board Room",
    color: "blue",
  },
  {
    id: 6,
    title: "Code Review",
    date: "2025-07-14",
    startTime: "15:00",
    endTime: "16:30",
    location: "Online",
    color: "pink",
  },
  {
    id: 7,
    title: "Marketing Sync",
    date: "2025-07-15",
    startTime: "10:00",
    endTime: "11:00",
    location: "Room 204",
    color: "green",
  },
  {
    id: 8,
    title: "Product Demo",
    date: "2025-07-15",
    startTime: "10:30",
    endTime: "12:00",
    location: "Auditorium",
    color: "purple",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function toAMPM(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

function getDuration(start: string, end: string): number {
  return toMinutes(end) - toMinutes(start);
}

function formatFullDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatShortDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function detectConflicts(
  events: Omit<CalEvent, "conflictsWith">[],
): CalEvent[] {
  const result: CalEvent[] = events.map((e) => ({ ...e, conflictsWith: [] }));
  for (let i = 0; i < result.length; i++) {
    for (let j = i + 1; j < result.length; j++) {
      if (result[i].date !== result[j].date) continue;
      const s1 = toMinutes(result[i].startTime);
      const e1 = toMinutes(result[i].endTime);
      const s2 = toMinutes(result[j].startTime);
      const e2 = toMinutes(result[j].endTime);
      if (s1 < e2 && s2 < e1) {
        result[i].conflictsWith.push(result[j].id);
        result[j].conflictsWith.push(result[i].id);
      }
    }
  }
  return result;
}

function uniqueDates(events: CalEvent[]): string[] {
  const dates = [...new Set(events.map((e) => e.date))].sort();
  return dates;
}

function totalConflicts(events: CalEvent[]): number {
  const pairs = new Set<string>();
  for (const ev of events) {
    for (const cid of ev.conflictsWith) {
      const key = [Math.min(ev.id, cid), Math.max(ev.id, cid)].join("-");
      pairs.add(key);
    }
  }
  return pairs.size;
}

// ─── Calendar SVG Icon ────────────────────────────────────────────────────────
function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <title>Calendar</title>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <title>Location</title>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <title>Time</title>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <title>Close</title>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div
      data-ocid="events.empty_state"
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <svg
        aria-hidden="true"
        width="80"
        height="80"
        viewBox="0 0 80 80"
        fill="none"
        className="mb-6 opacity-40"
      >
        <title>No events</title>
        <rect
          x="10"
          y="15"
          width="60"
          height="55"
          rx="6"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-muted-foreground"
        />
        <line
          x1="10"
          y1="30"
          x2="70"
          y2="30"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-muted-foreground"
        />
        <line
          x1="25"
          y1="8"
          x2="25"
          y2="22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-muted-foreground"
        />
        <line
          x1="55"
          y1="8"
          x2="55"
          y2="22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-muted-foreground"
        />
        <path
          d="M28 50 L36 58 L52 42"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-muted-foreground"
        />
      </svg>
      <p className="text-lg font-semibold text-muted-foreground">
        No events found
      </p>
      <p className="text-sm text-muted-foreground/60 mt-1">
        Try adjusting your date filter
      </p>
    </div>
  );
}

// ─── Event Card ───────────────────────────────────────────────────────────────
interface EventCardProps {
  event: CalEvent;
  allEvents: CalEvent[];
  index: number;
  isNew?: boolean;
  onClick: (event: CalEvent) => void;
}

function EventCard({
  event,
  allEvents,
  index,
  isNew,
  onClick,
}: EventCardProps) {
  const isConflicted = event.conflictsWith.length > 0;
  const duration = getDuration(event.startTime, event.endTime);
  const accentColor = COLOR_MAP[event.color];
  const bgTint = isConflicted
    ? "rgba(239,68,68,0.07)"
    : COLOR_BG_MAP[event.color];

  const cardStyle: React.CSSProperties = {
    borderLeft: `3px solid ${accentColor}`,
    backgroundColor: bgTint,
    animationDelay: `${index * 50}ms`,
  };

  return (
    <button
      type="button"
      data-ocid={`events.item.${index + 1}`}
      onClick={() => onClick(event)}
      style={cardStyle}
      className={[
        "w-full text-left rounded-xl border border-border/60 p-4 cursor-pointer",
        "transition-smooth hover:shadow-elevated hover:scale-[1.01]",
        "animate-fade-in-up",
        isNew ? "animate-highlight-new" : "",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-foreground text-sm leading-snug flex-1 min-w-0 truncate">
          {event.title}
        </h3>
        <span
          className={[
            "inline-flex items-center gap-1 rounded-full text-xs px-2 py-0.5 font-semibold shrink-0",
            isConflicted
              ? "bg-destructive/20 text-red-400 animate-conflict-pulse"
              : "bg-green-900/30 text-green-400",
          ].join(" ")}
        >
          {isConflicted ? "⚠ Conflict" : "✓ Clear"}
        </span>
      </div>

      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="inline-block rounded-full bg-primary/20 text-primary text-xs px-2 py-0.5 font-medium font-mono">
          {formatShortDate(event.date)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-1">
        <ClockIcon className="w-3.5 h-3.5 shrink-0" />
        <span className="font-mono">
          {toAMPM(event.startTime)} → {toAMPM(event.endTime)}
        </span>
        <span className="text-muted-foreground/50">·</span>
        <span>{duration} min</span>
      </div>

      {event.location && (
        <div className="flex items-center gap-1.5 text-muted-foreground/70 text-xs">
          <PinIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{event.location}</span>
        </div>
      )}

      {isConflicted && (
        <div className="mt-2 pt-2 border-t border-border/40">
          <p className="text-xs text-red-400/80">
            Conflicts with:{" "}
            {event.conflictsWith
              .map((cid) => allEvents.find((e) => e.id === cid)?.title)
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      )}
    </button>
  );
}

// ─── Event Detail Modal ───────────────────────────────────────────────────────
interface ModalProps {
  event: CalEvent;
  allEvents: CalEvent[];
  onClose: () => void;
}

function EventModal({ event, allEvents, onClose }: ModalProps) {
  const isConflicted = event.conflictsWith.length > 0;
  const duration = getDuration(event.startTime, event.endTime);
  const accentColor = COLOR_MAP[event.color];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      data-ocid="events.dialog"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      role="presentation"
    >
      <dialog
        className="relative bg-card border border-border rounded-2xl shadow-modal w-full max-w-[480px] animate-slide-in-down overflow-hidden p-0 open:block"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        open
        aria-label={event.title}
      >
        {/* Color accent top bar */}
        <div className="h-1 w-full" style={{ backgroundColor: accentColor }} />

        <div className="p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <h2 className="text-xl font-bold text-foreground leading-tight flex-1 min-w-0">
              {event.title}
            </h2>
            <button
              type="button"
              data-ocid="events.close_button"
              onClick={onClose}
              className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-smooth"
              aria-label="Close modal"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3 mb-5">
            <div className="flex items-center gap-2 text-sm">
              <CalendarIcon className="w-4 h-4 text-primary shrink-0" />
              <span className="text-muted-foreground">
                {formatFullDate(event.date)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ClockIcon className="w-4 h-4 text-primary shrink-0" />
              <span className="font-mono text-foreground">
                {toAMPM(event.startTime)} → {toAMPM(event.endTime)}
              </span>
              <span className="text-muted-foreground">({duration} min)</span>
            </div>
            {event.location && (
              <div className="flex items-center gap-2 text-sm">
                <PinIcon className="w-4 h-4 text-primary shrink-0" />
                <span className="text-muted-foreground">{event.location}</span>
              </div>
            )}
          </div>

          <div
            className={[
              "rounded-xl p-4 border",
              isConflicted
                ? "bg-destructive/10 border-destructive/30"
                : "bg-green-900/20 border-green-700/30",
            ].join(" ")}
          >
            {isConflicted ? (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">⚠️</span>
                  <p className="font-semibold text-red-400 text-sm">
                    Scheduling conflicts detected
                  </p>
                </div>
                <ul className="space-y-1.5">
                  {event.conflictsWith.map((cid) => {
                    const conflict = allEvents.find((e) => e.id === cid);
                    if (!conflict) return null;
                    return (
                      <li
                        key={cid}
                        className="flex items-center gap-2 text-xs text-red-300/80"
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: COLOR_MAP[conflict.color] }}
                        />
                        <span className="font-medium">{conflict.title}</span>
                        <span className="text-muted-foreground">
                          {toAMPM(conflict.startTime)} –{" "}
                          {toAMPM(conflict.endTime)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-lg">✅</span>
                <p className="text-green-400 text-sm font-medium">
                  No scheduling conflicts
                </p>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}

// ─── Add Event Form ───────────────────────────────────────────────────────────
interface AddEventFormProps {
  onAdd: (event: Omit<CalEvent, "conflictsWith">) => void;
}

const EVENT_COLORS: EventColor[] = [
  "blue",
  "green",
  "purple",
  "orange",
  "pink",
];

function AddEventForm({ onAdd }: AddEventFormProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [timeError, setTimeError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTimeError("");
    if (toMinutes(endTime) <= toMinutes(startTime)) {
      setTimeError("End time must be after start time.");
      return;
    }
    const colorIndex = Math.floor(Math.random() * EVENT_COLORS.length);
    onAdd({
      id: Date.now(),
      title: title.trim(),
      date,
      startTime,
      endTime,
      location: location.trim() || undefined,
      color: EVENT_COLORS[colorIndex],
    });
    setTitle("");
    setDate("");
    setStartTime("");
    setEndTime("");
    setLocation("");
  };

  return (
    <section className="bg-card border border-border rounded-2xl p-6 shadow-subtle">
      <h2 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
        <span className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center text-primary text-sm">
          +
        </span>
        Add New Event
      </h2>
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        data-ocid="add_event.form"
      >
        <div>
          <label
            htmlFor="event-title"
            className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5"
          >
            Event Title <span className="text-destructive">*</span>
          </label>
          <input
            id="event-title"
            data-ocid="add_event.title_input"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Team standup"
            className="w-full rounded-lg border border-input bg-muted/40 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/60 transition-smooth"
          />
        </div>

        <div>
          <label
            htmlFor="event-date"
            className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5"
          >
            Date <span className="text-destructive">*</span>
          </label>
          <input
            id="event-date"
            data-ocid="add_event.date_input"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-input bg-muted/40 px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/60 transition-smooth"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="event-start"
              className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5"
            >
              Start Time <span className="text-destructive">*</span>
            </label>
            <input
              id="event-start"
              data-ocid="add_event.start_time_input"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-lg border border-input bg-muted/40 px-3 py-2.5 text-sm text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-ring/60 transition-smooth"
            />
          </div>
          <div>
            <label
              htmlFor="event-end"
              className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5"
            >
              End Time <span className="text-destructive">*</span>
            </label>
            <input
              id="event-end"
              data-ocid="add_event.end_time_input"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-lg border border-input bg-muted/40 px-3 py-2.5 text-sm text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-ring/60 transition-smooth"
            />
          </div>
        </div>

        {timeError && (
          <p
            data-ocid="add_event.field_error"
            className="text-destructive text-xs flex items-center gap-1.5"
          >
            <span>⚠</span> {timeError}
          </p>
        )}

        <div>
          <label
            htmlFor="event-location"
            className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5"
          >
            Location{" "}
            <span className="text-muted-foreground/40 font-normal normal-case">
              (optional)
            </span>
          </label>
          <input
            id="event-location"
            data-ocid="add_event.location_input"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Conference Room B"
            className="w-full rounded-lg border border-input bg-muted/40 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/60 transition-smooth"
          />
        </div>

        <button
          type="submit"
          data-ocid="add_event.submit_button"
          className="w-full rounded-lg bg-primary text-primary-foreground font-semibold text-sm py-2.5 px-4 hover:opacity-90 active:scale-[0.99] transition-smooth"
        >
          Add Event
        </button>
      </form>
    </section>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [events, setEvents] = useState<CalEvent[]>(() =>
    detectConflicts(INITIAL_EVENTS_RAW),
  );
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("startTime");
  const [selectedEvent, setSelectedEvent] = useState<CalEvent | null>(null);
  const [newEventId, setNewEventId] = useState<number | null>(null);
  const newCardRef = useRef<HTMLDivElement>(null);

  // Stats
  const totalEvents = events.length;
  const conflictCount = totalConflicts(events);
  const dateCount = uniqueDates(events).length;
  const dates = uniqueDates(events);

  // Filter + sort
  const filtered = events.filter((e) =>
    selectedDate === "all" ? true : e.date === selectedDate,
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortMode === "startTime") {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return toMinutes(a.startTime) - toMinutes(b.startTime);
    }
    return (
      getDuration(a.startTime, a.endTime) - getDuration(b.startTime, b.endTime)
    );
  });

  const handleAdd = useCallback(
    (raw: Omit<CalEvent, "conflictsWith">) => {
      const updated = detectConflicts([
        ...events.map(({ conflictsWith: _, ...rest }) => rest),
        raw,
      ]);
      setEvents(updated);
      setNewEventId(raw.id);
      const newConflicts = totalConflicts(updated);
      toast.success(
        `Event added! ${newConflicts} conflict${newConflicts !== 1 ? "s" : ""} detected.`,
        {
          duration: 3000,
        },
      );
      // Scroll to new card
      setTimeout(() => {
        newCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        setTimeout(() => setNewEventId(null), 2000);
      }, 100);
    },
    [events],
  );

  const handleCardClick = useCallback((event: CalEvent) => {
    setSelectedEvent(event);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-card border-b border-border/60 shadow-subtle">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
              <CalendarIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground leading-none">
                EventSync
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Smart scheduling with conflict detection
              </p>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: "Total Events",
                value: totalEvents,
                ocid: "stats.total_events",
              },
              {
                label: "Conflicts",
                value: conflictCount,
                ocid: "stats.conflicts",
                alert: conflictCount > 0,
              },
              {
                label: "Dates Covered",
                value: dateCount,
                ocid: "stats.dates_covered",
              },
            ].map(({ label, value, ocid, alert }) => (
              <div
                key={label}
                data-ocid={ocid}
                className={[
                  "rounded-lg px-3 py-2 text-center border",
                  alert
                    ? "bg-destructive/10 border-destructive/30"
                    : "bg-muted/40 border-border/40",
                ].join(" ")}
              >
                <div
                  className={`text-xl font-bold font-mono ${alert ? "text-red-400" : "text-primary"}`}
                >
                  {value}
                </div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 space-y-8">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="date-filter"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
            >
              Date
            </label>
            <select
              id="date-filter"
              data-ocid="events.date_filter"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-input bg-muted/40 px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/60 transition-smooth"
            >
              <option value="all">All Dates</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatShortDate(d)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Sort
            </span>
            <div className="flex rounded-lg border border-border overflow-hidden">
              {(["startTime", "duration"] as SortMode[]).map((mode) => (
                <button
                  type="button"
                  key={mode}
                  data-ocid={`events.sort_${mode}`}
                  onClick={() => setSortMode(mode)}
                  className={[
                    "px-3 py-1.5 text-xs font-semibold transition-smooth",
                    sortMode === mode
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/60",
                  ].join(" ")}
                >
                  {mode === "startTime" ? "Start Time" : "Duration"}
                </button>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              No conflict
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              Conflict
            </span>
          </div>
        </div>

        {/* Events grid */}
        {sorted.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sorted.map((event, index) => (
              <div
                key={event.id}
                ref={event.id === newEventId ? newCardRef : undefined}
              >
                <EventCard
                  event={event}
                  allEvents={events}
                  index={index}
                  isNew={event.id === newEventId}
                  onClick={handleCardClick}
                />
              </div>
            ))}
          </div>
        )}

        {/* Add Event Form */}
        <AddEventForm onAdd={handleAdd} />
      </main>

      {/* ── Footer ── */}
      <footer className="bg-muted/40 border-t border-border/40 py-4 px-4 sm:px-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground transition-smooth"
        >
          Built with love using caffeine.ai
        </a>
      </footer>

      {/* ── Modal ── */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          allEvents={events}
          onClose={() => setSelectedEvent(null)}
        />
      )}

      <Toaster position="bottom-right" />
    </div>
  );
}
