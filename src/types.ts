export interface Habit {
  id: string;
  name: string;
  createdAt: string;
  // Maps ISO date string "YYYY-MM-DD" -> true (completed) or false (missed)
  history: Record<string, boolean>;
}

export interface DayInfo {
  dateString: string; // "YYYY-MM-DD"
  dayName: string; // "Mon", "Tue", etc.
  shortLabel: string; // "M", "T", "W", etc.
  isToday: boolean;
  dateNumber: number; // e.g., 23
}
