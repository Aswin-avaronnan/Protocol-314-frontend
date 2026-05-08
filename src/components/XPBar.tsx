'use client'

interface XPBarProps {
  level: number
  xp: number
}

export default function XPBar({ level, xp }: XPBarProps) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Level display */}
      <div className="md:col-span-1 border border-green-900 p-4 bg-zinc-950">
        <div className="text-[10px] text-green-800 mb-2 font-bold">USER_RANK</div>
        <div className="text-3xl font-black italic">LVL.0{level}</div>
      </div>

      {/* XP progress bar */}
      <div className="md:col-span-3 border border-green-900 p-4 bg-zinc-950">
        <div className="flex justify-between text-[10px] text-green-800 mb-2 font-bold">
          <span>NEURAL_PROGRESS_XP</span>
          <span>{xp}%</span>
        </div>
        <div className="w-full h-4 bg-black border border-green-900 relative overflow-hidden">
          <div
            className="h-full bg-green-500 shadow-[0_0_15px_#22c55e] transition-all duration-700 ease-out"
            style={{ width: `${xp}%` }}
          >
            <div className="w-full h-full animate-[pulse_2s_infinite] bg-white/20" />
          </div>
        </div>
      </div>
    </section>
  )
}
