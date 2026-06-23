import { motion } from "motion/react";
import { Check, Flame } from "lucide-react";
import { DayInfo } from "../types";

interface CalendarGridProps {
  weekDays: DayInfo[];
  history: Record<string, boolean>;
  onToggleDay: (dateString: string) => void;
}

export default function CalendarGrid({ weekDays, history, onToggleDay }: CalendarGridProps) {
  return (
    <div id="calendar-grid-container" className="w-full">
      <div className="grid grid-cols-7 gap-3 sm:gap-4 text-center">
        {weekDays.map((day) => {
          const isCompleted = !!history[day.dateString];
          
          return (
            <div
              key={day.dateString}
              id={`day-${day.dateString}`}
              className="flex flex-col items-center gap-1.5"
            >
              {/* Day label: M, T, W... */}
              <span className={`text-xs font-semibold tracking-wider uppercase ${
                day.isToday ? "text-emerald-500 font-bold" : "text-slate-400"
              }`}>
                {day.shortLabel}
              </span>

              {/* Day clickable circle */}
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onToggleDay(day.dateString)}
                type="button"
                className={`relative flex flex-col items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-2xl cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 ${
                  isCompleted
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                } ${
                  day.isToday ? "border-2 border-emerald-500 ring-2 ring-emerald-500/10" : "border border-slate-200/50"
                }`}
              >
                {/* Visual day number in the corner/top */}
                <span className={`text-[10px] absolute top-1.5 ${
                  isCompleted ? "text-emerald-100" : "text-slate-400"
                }`}>
                  {day.dateNumber}
                </span>

                {/* Main status indicator */}
                <span className="mt-3">
                  {isCompleted ? (
                    <motion.div
                      initial={{ scale: 0.5, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    >
                      <Check className="w-4 h-4 text-white font-black" />
                    </motion.div>
                  ) : day.isToday ? (
                    <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
                  ) : (
                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                  )}
                </span>

                {/* Inner Indicator for Today */}
                {day.isToday && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
              </motion.button>

              {/* Day label for Mobile (e.g. 23) in smaller format */}
              <span className="text-[10px] text-slate-400 font-medium sm:hidden">
                {day.dayName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
