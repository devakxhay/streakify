import { Flame, Trophy, Percent } from "lucide-react";

interface StatsCardProps {
  currentStreak: number;
  bestStreak: number;
  weeklyCompletionCount: number;
}

export default function StatsCard({ currentStreak, bestStreak, weeklyCompletionCount }: StatsCardProps) {
  const percentage = Math.round((weeklyCompletionCount / 7) * 100);

  return (
    <div id="stats-dashboard" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Current Streak */}
      <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
          <Flame className={`w-6 h-6 ${currentStreak > 0 ? "animate-bounce" : ""}`} />
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Streak</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-800">{currentStreak}</span>
            <span className="text-xs text-slate-500">{currentStreak === 1 ? "day" : "days"}</span>
          </div>
        </div>
      </div>

      {/* Best Streak */}
      <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-50 text-yellow-500">
          <Trophy className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Best Streak</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-800">{bestStreak}</span>
            <span className="text-xs text-slate-500">{bestStreak === 1 ? "day" : "days"}</span>
          </div>
        </div>
      </div>

      {/* Weekly Score */}
      <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
          <Percent className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Weekly Score</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-emerald-600 font-mono">{percentage}%</span>
            <span className="text-xs text-slate-500">({weeklyCompletionCount}/7)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
