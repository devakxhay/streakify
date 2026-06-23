"use client";

import { useState, useEffect, FormEvent } from "react";
import { 
  Flame, 
  Plus, 
  Trash2, 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Edit3, 
  CheckCircle2, 
  HelpCircle 
} from "lucide-react";
import { motion } from "motion/react";

import { Habit } from "./types";
import { 
  formatDateKey, 
  getCurrentWeekDays, 
  calculateCurrentStreak, 
  calculateBestStreak 
} from "./utils";
import CalendarGrid from "./components/CalendarGrid";
import StatsCard from "./components/StatsCard";

// Initial sample habits to seed first-time users
const DEFAULT_HABITS: Habit[] = [
  {
    id: "h1",
    name: "💧 Drink 8 Glasses of Water",
    createdAt: new Date().toISOString(),
    history: {
      [formatDateKey(new Date())]: true,
      [formatDateKey(new Date(Date.now() - 86400000))]: true, // Yesterday
      [formatDateKey(new Date(Date.now() - 172800000))]: true, // Days ago
    }
  },
  {
    id: "h2",
    name: "📚 Read for 20 Minutes",
    createdAt: new Date().toISOString(),
    history: {
      [formatDateKey(new Date())]: true,
      [formatDateKey(new Date(Date.now() - 86400000))]: false,
      [formatDateKey(new Date(Date.now() - 172800000))]: true,
    }
  },
  {
    id: "h3",
    name: "🧘‍♀️ Meditate & Breathe",
    createdAt: new Date().toISOString(),
    history: {}
  }
];

const MOTIVATIONAL_QUOTES = [
  "Small daily improvements over time lead to stunning results.",
  "Discipline is choosing between what you want now and what you want most.",
  "You do not rise to the level of your goals. You fall to the level of your systems.",
  "It is not what we do once in a while that shapes our lives. It's what we do consistently.",
  "Your habits shape your identity. Master them one day at a time."
];

export default function App() {
  // Get active system day in YYYY-MM-DD
  const todayObj = new Date();
  const todayStr = formatDateKey(todayObj);

  // Core habits state
  const [habits, setHabits] = useState<Habit[]>([]);
  const [activeHabitId, setActiveHabitId] = useState<string>("");
  const [newHabitName, setNewHabitName] = useState<string>("");
  
  // Navigation for active weeks
  const [weekOffset, setWeekOffset] = useState<number>(0);
  
  // Inline rename state
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [editNameText, setEditNameText] = useState<string>("");

  // Inspirational Quote
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Initialize/hydrate state from LocalStorage on mount
  useEffect(() => {
    setTimeout(() => {
      const saved = localStorage.getItem("habit_tracker_habits");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed) && parsed.length > 0) {
            setHabits(parsed);
            setActiveHabitId(parsed[0].id);
            setQuoteIndex(Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));
            return;
          }
        } catch {
          // ignore
        }
      }
      setHabits(DEFAULT_HABITS);
      setActiveHabitId(DEFAULT_HABITS[0].id);
      setQuoteIndex(Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));
    }, 0);
  }, []);

  // Sync state to localstorage when changes happen
  const saveHabits = (updatedHabits: Habit[]) => {
    setHabits(updatedHabits);
    localStorage.setItem("habit_tracker_habits", JSON.stringify(updatedHabits));
  };

  // Find currently active habit
  const activeHabit = habits.find((h) => h.id === activeHabitId) || habits[0];

  // Pivot Date for Week calculation
  const pivotDate = new Date();
  pivotDate.setDate(todayObj.getDate() + (weekOffset * 7));
  const weekDays = getCurrentWeekDays(pivotDate);

  // Toggles the completion status of a specific day
  const handleToggleDay = (dateString: string) => {
    if (!activeHabit) return;

    const updatedHabits = habits.map((h) => {
      if (h.id === activeHabit.id) {
        const currentVal = !h.history[dateString];
        return {
          ...h,
          history: {
            ...h.history,
            [dateString]: currentVal,
          },
        };
      }
      return h;
    });

    saveHabits(updatedHabits);
  };

  // Create a brand new custom habit
  const handleAddHabit = (e: FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit: Habit = {
      id: "h_" + Date.now(),
      name: newHabitName.trim(),
      createdAt: new Date().toISOString(),
      history: {},
    };

    const updated = [...habits, newHabit];
    saveHabits(updated);
    setActiveHabitId(newHabit.id);
    setNewHabitName("");
  };

  // Trigger editing a habit's name
  const startEditing = (habit: Habit) => {
    setEditingHabitId(habit.id);
    setEditNameText(habit.name);
  };

  // Save changes to habit name
  const saveEditedName = (id: string) => {
    if (!editNameText.trim()) return;
    const updated = habits.map((h) => {
      if (h.id === id) {
        return { ...h, name: editNameText.trim() };
      }
      return h;
    });
    saveHabits(updated);
    setEditingHabitId(null);
  };

  // Delete a habit from list
  const handleDeleteHabit = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      const remaining = habits.filter((h) => h.id !== id);
      saveHabits(remaining);
      if (activeHabitId === id && remaining.length > 0) {
        setActiveHabitId(remaining[0].id);
      } else if (remaining.length === 0) {
        // Hydrate with an empty placeholder habit if none remaining
        const fallback: Habit = {
          id: "h_fallback",
          name: "✨ Make My Bed Today",
          createdAt: new Date().toISOString(),
          history: {},
        };
        saveHabits([fallback]);
        setActiveHabitId(fallback.id);
      }
    }
  };

  // Clean current week's history entries for the active habit
  const handleResetCurrentWeek = () => {
    if (!activeHabit) return;
    if (confirm("Reset current week completions for this habit?")) {
      const updated = habits.map((h) => {
        if (h.id === activeHabit.id) {
          const cleanHistory = { ...h.history };
          weekDays.forEach((day) => {
            delete cleanHistory[day.dateString];
          });
          return {
            ...h,
            history: cleanHistory,
          };
        }
        return h;
      });
      saveHabits(updated);
    }
  };

  // Quickly complete all 7 days of the active week panel
  const handleCompleteAllWeek = () => {
    if (!activeHabit) return;
    const updated = habits.map((h) => {
      if (h.id === activeHabit.id) {
        const fullHistory = { ...h.history };
        weekDays.forEach((day) => {
          fullHistory[day.dateString] = true;
        });
        return {
          ...h,
          history: fullHistory,
        };
      }
      return h;
    });
    saveHabits(updated);
  };

  // Live Calculations
  const currentStreak = activeHabit ? calculateCurrentStreak(activeHabit.history, todayStr) : 0;
  const bestStreak = activeHabit ? calculateBestStreak(activeHabit.history) : 0;

  // Number of completions for the loaded week template
  const weeklyCompletionCount = activeHabit 
    ? weekDays.filter((d) => !!activeHabit.history[d.dateString]).length 
    : 0;

  return (
    <div id="app-root" className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Sleek top navigation bar */}
      <header id="app-header" className="sticky top-0 z-10 backdrop-blur-md bg-white/80 border-b border-slate-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
              <Flame className="w-5.5 h-5.5 animate-pulse text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">Streakify</h1>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">Habit Streak Tracker</p>
            </div>
          </div>

          {/* Prompting motivational hint or date */}
          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold bg-emerald-50/50 text-emerald-700 px-3.5 py-1.5 rounded-full border border-emerald-100/50">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>Success comes with continuous action. Keep going!</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SIDE PANEL: Manage & Switch Habits */}
          <div id="side-panel-habits" className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/50 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">Your Daily Discipline</h2>
                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md font-mono font-medium">
                  {habits.length} {habits.length === 1 ? "Habit" : "Habits"}
                </span>
              </div>

              {/* Input for new habit */}
              <form onSubmit={handleAddHabit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Insert custom habit..."
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  className="flex-1 text-sm bg-slate-50 text-slate-800 border border-slate-200 focus:outline-none focus:border-emerald-500 rounded-xl px-3 py-2.5"
                />
                <button
                  type="submit"
                  aria-label="Add new habit"
                  className="flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 cursor-pointer text-white px-3 py-2.5 rounded-xl transition shadow shadow-emerald-500/10 focus:ring-2 focus:ring-emerald-400"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </form>

              {/* List of custom habits */}
              <div className="space-y-2 mt-4 max-h-[300px] overflow-y-auto pr-1">
                {habits.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    No habits active yet. Add one above!
                  </div>
                ) : (
                  habits.map((habit) => {
                    const isActive = activeHabitId === habit.id;
                    const countCompleted = Object.values(habit.history).filter(Boolean).length;
                    
                    return (
                      <motion.div
                        layoutId={`habit-card-${habit.id}`}
                        key={habit.id}
                        onClick={() => {
                          setActiveHabitId(habit.id);
                          setWeekOffset(0); // Reset week navigation to current when switching
                        }}
                        className={`group relative flex flex-col justify-between p-3.5 rounded-2xl cursor-pointer border transition-all ${
                          isActive
                            ? "bg-slate-900 border-slate-900 text-white shadow-md"
                            : "bg-slate-50 hover:bg-slate-100/70 border-slate-100 text-slate-700"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          {editingHabitId === habit.id ? (
                            <input
                              type="text"
                              value={editNameText}
                              onChange={(e) => setEditNameText(e.target.value)}
                              onBlur={() => saveEditedName(habit.id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveEditedName(habit.id);
                                if (e.key === "Escape") setEditingHabitId(null);
                              }}
                              autoFocus
                              className="text-sm border-b border-emerald-400 bg-transparent text-white focus:outline-none w-full"
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <span className="text-sm font-semibold tracking-tight transition group-hover:translate-x-0.5">
                              {habit.name}
                            </span>
                          )}

                          {/* Action tools */}
                          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              aria-label="Rename habit"
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditing(habit);
                              }}
                              className={`p-1 rounded-md transition ${isActive ? "hover:bg-slate-800 text-slate-300" : "hover:bg-slate-200 text-slate-400"}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete habit"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteHabit(habit.id, habit.name);
                              }}
                              className={`p-1 rounded-md transition ${isActive ? "hover:bg-slate-800 text-red-400" : "hover:bg-slate-200 text-red-500"}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Extra tiny stats in list item */}
                        <div className="flex items-center justify-between mt-3">
                          <span className={`text-[10px] ${isActive ? "text-slate-400" : "text-slate-500"}`}>
                            Completed {countCompleted} {countCompleted === 1 ? "day" : "days"}
                          </span>
                          
                          {/* Tiny Indicator badge */}
                          {isActive && (
                            <span className="flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                              Active
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Motivational Quote Block */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-500/10 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-200 animate-spin" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-100">Daily Inspiration</span>
              </div>
              <p className="text-sm font-medium leading-relaxed italic text-emerald-50">
                &ldquo;{MOTIVATIONAL_QUOTES[quoteIndex]}&rdquo;
              </p>
              <div className="flex justify-between items-center text-[10px] text-emerald-200 pt-2 border-t border-emerald-400/30">
                <span>Keep your calendar green</span>
                <button
                  type="button"
                  onClick={() => setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length)}
                  className="hover:text-white transition flex items-center gap-1 text-emerald-100 font-semibold"
                >
                  <RefreshCw className="w-3 h-3" /> Next Quote
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE PANEL: Detailed Week Grid, Toggles, and Live Metrics */}
          <div id="main-panel-tracker" className="lg:col-span-8 space-y-6">
            
            {activeHabit ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/50 shadow-sm space-y-8">
                
                {/* Habit title header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-md">
                        Focus Area
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                      {activeHabit.name}
                    </h2>
                  </div>

                  {/* Week navigation control buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWeekOffset((prev) => prev - 1)}
                      className="p-2 border border-slate-100 hover:border-slate-200 bg-slate-50 rounded-xl text-slate-600 hover:text-slate-900 transition flex items-center gap-1"
                      title="Previous Week"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold text-slate-600 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-xl min-w-[100px] text-center">
                      {weekOffset === 0 
                        ? "This Week" 
                        : weekOffset === -1 
                        ? "Last Week" 
                        : `${Math.abs(weekOffset)} Weeks Ago`
                      }
                    </span>
                    <button
                      type="button"
                      onClick={() => setWeekOffset((prev) => Math.min(prev + 1, 0))} // Prevent navigating to the future
                      disabled={weekOffset === 0}
                      className={`p-2 border border-slate-100 hover:border-slate-200 bg-slate-50 rounded-xl text-slate-600 hover:text-slate-900 transition flex items-center gap-1 ${
                        weekOffset === 0 ? "opacity-40 cursor-not-allowed" : ""
                      }`}
                      title="Next Week"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Grid Visual Wrapper */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
                    <span>Click days to toggle completions:</span>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 block" /> Completed
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-slate-100 border border-slate-200 block" /> Pending/Missed
                      </span>
                    </div>
                  </div>

                  {/* Dynamic interactive grid component */}
                  <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100">
                    <CalendarGrid
                      weekDays={weekDays}
                      history={activeHabit.history}
                      onToggleDay={handleToggleDay}
                    />
                  </div>
                </div>

                {/* Bulk interactive control row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <HelpCircle className="w-4 h-4" />
                    <span>Consistency builds habits. Try to finish 4+ days of the week!</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCompleteAllWeek}
                      className="text-xs font-bold text-emerald-600 hover:text-white border border-emerald-200 hover:bg-emerald-500 cursor-pointer px-3.5 py-2 rounded-xl transition-all"
                    >
                      Complete All Days
                    </button>
                    <button
                      type="button"
                      onClick={handleResetCurrentWeek}
                      className="text-xs font-bold text-slate-400 hover:text-slate-600 px-3.5 py-2 rounded-xl hover:bg-slate-50 transition"
                    >
                      Reset Week
                    </button>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-slate-100 my-6" />

                {/* Stats Dashboard */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold tracking-tight text-slate-900">
                    Real-Time Performance Metrics
                  </h3>
                  <StatsCard
                    currentStreak={currentStreak}
                    bestStreak={bestStreak}
                    weeklyCompletionCount={weeklyCompletionCount}
                  />
                </div>

              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/50 shadow-sm">
                <p className="text-slate-400">No active habit. Select or create one to start tracking!</p>
              </div>
            )}

            {/* Habit tracking tips card */}
            <div className="bg-white border border-slate-200/50 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-slate-800">Did you know?</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Keeping your current streak calculation is easy: as long as you tick off a habit by the end of today, the flame stays hot! If today is still pending, the app holds the streak active so you have plenty of time to build momentum.
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
