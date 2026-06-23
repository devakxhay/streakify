import { DayInfo } from "./types";

/**
 * Formats a Date object to YYYY-MM-DD local format
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Generates the 7 days of the current week (Monday to Sunday)
 */
export function getCurrentWeekDays(pivotDate: Date = new Date()): DayInfo[] {
  const result: DayInfo[] = [];
  const currentDayOfWeek = pivotDate.getDay(); // 0 is Sunday, 1 is Monday, etc.
  
  // In our standard, Monday is the first day of the week.
  // Calculate relative offset of Monday for the current week:
  // If today is Sunday (0), Monday of this week was 6 days ago.
  // If today is Monday (1), Monday of this week is today (0 offset).
  const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
  
  const mondayOfThisWeek = new Date(pivotDate);
  mondayOfThisWeek.setDate(pivotDate.getDate() + mondayOffset);

  const shortLabels = ["M", "T", "W", "T", "F", "S", "S"];
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const todayStr = formatDateKey(pivotDate);

  for (let i = 0; i < 7; i++) {
    const d = new Date(mondayOfThisWeek);
    d.setDate(mondayOfThisWeek.getDate() + i);
    const dateStr = formatDateKey(d);

    result.push({
      dateString: dateStr,
      dayName: dayNames[i],
      shortLabel: shortLabels[i],
      isToday: dateStr === todayStr,
      dateNumber: d.getDate(),
    });
  }

  return result;
}

/**
 * Calculates current streak (consecutive completed days ending on/before today)
 */
export function calculateCurrentStreak(history: Record<string, boolean>, todayStr: string): number {
  let streak = 0;
  const currentDate = new Date(todayStr);

  // Helper to subtract 1 day
  const prevDay = (d: Date) => {
    const res = new Date(d);
    res.setDate(res.getDate() - 1);
    return res;
  };

  // If today is completed, trace backwards
  if (history[todayStr]) {
    let checkDateString = todayStr;
    let targetDate = currentDate;
    while (history[checkDateString]) {
      streak++;
      targetDate = prevDay(targetDate);
      checkDateString = formatDateKey(targetDate);
    }
  } else {
    // If today is not completed, peek yesterday to check if there is an unbroken streak
    const yesterdayDate = prevDay(currentDate);
    const yesterdayStr = formatDateKey(yesterdayDate);
    
    if (history[yesterdayStr]) {
      let targetDate = yesterdayDate;
      let checkDateString = yesterdayStr;
      while (history[checkDateString]) {
        streak++;
        targetDate = prevDay(targetDate);
        checkDateString = formatDateKey(targetDate);
      }
    }
  }

  return streak;
}

/**
 * Calculates best streak of all time
 */
export function calculateBestStreak(history: Record<string, boolean>): number {
  // Filter for completed days, then sort them
  const completedKeys = Object.keys(history).filter((key) => history[key] === true);
  if (completedKeys.length === 0) return 0;

  // Sort dates chronologically
  completedKeys.sort((a, b) => {
    return new Date(a).getTime() - new Date(b).getTime();
  });

  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < completedKeys.length; i++) {
    const prevStr = completedKeys[i - 1];
    const currStr = completedKeys[i];

    const prevDate = new Date(prevStr + "T00:00:00");
    const currDate = new Date(currStr + "T00:00:00");

    // Clear hours for absolute diff
    const diffTime = Math.abs(currDate.getTime() - prevDate.getTime());
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      currentStreak++;
    } else if (diffDays > 1) {
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
      currentStreak = 1;
    }
    // diffDays === 0 shouldn't happen under unique keys
  }

  return Math.max(maxStreak, currentStreak);
}
