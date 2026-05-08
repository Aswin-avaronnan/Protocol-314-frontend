'use client'
import { useState, useEffect } from 'react'
import AuthGate from '@/components/Auth'
import XPBar from '@/components/XPBar'
import Terminal from '@/components/Terminal'
import { supabase } from '@/lib/supabase'

const HF_API_URL = 'https://aswinav-protocol-314-backend.hf.space'

type Mission = {
  title: string
  task: string
}

export default function CyberDeck() {
  // --- STATE ---
  const [code, setCode] = useState('')
  const [status, setStatus] = useState('IDLE')
  const [terminalOutput, setTerminalOutput] = useState('ESTABLISHING NEURAL LINK...')
  const [level, setLevel] = useState(0)
  const [xp, setXp] = useState(0)
  const [completedDays, setCompletedDays] = useState<number[]>([])
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<{ id: string } | null>(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  // FIX-01: mission state was never declared — caused ReferenceError crash
  const [mission, setMission] = useState<Mission | null>(null)

  // --- AUTH STATE LISTENER (replaces window.location.reload) ---
  useEffect(() => {
    setMounted(true)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
        setIsAuthLoading(false)
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  // --- BOOT SEQUENCE: fetch profile + first mission after auth resolves ---
  useEffect(() => {
    if (isAuthLoading) return   // wait for auth to resolve
    if (!user) return           // FIX-04: null-guard — don't fetch if not logged in

    const syncProfile = async () => {
      try {
        const response = await fetch(`${HF_API_URL}/profile/${user.id}`)
        if (!response.ok) {
          setTerminalOutput('LOCAL_MODE: ARCHIVE CONNECTION PENDING...')
          return
        }

        const profileData = await response.json()
        setLevel(profileData.level || 0)
        setXp(profileData.xp || 0)

        // FIX-02: ensure completed_days is always number[]
        const days: number[] = (profileData.completed_days || []).map(Number)
        setCompletedDays(days)

        // Fetch the current active mission
        const nextDay = days.length + 1
        const missionRes = await fetch(`${HF_API_URL}/mission/${nextDay}`)
        if (missionRes.ok) {
          setMission(await missionRes.json())
        }

        setTerminalOutput('SYNC_COMPLETE. WELCOME BACK, OPERATIVE.')
      } catch {
        setTerminalOutput('OFFLINE_MODE: RUNNING ON CACHED DATA.')
      }
    }

    syncProfile()
  }, [user, isAuthLoading])

  // --- BREACH HANDLER ---
  const handleBreach = async () => {
    if (!user) return
    setStatus('BREACHING')
    setTerminalOutput('UPLOADING SCRIPTS TO NEURAL CORE...')

    try {
      const currentDay = completedDays.length + 1  // FIX-03: was length (off by one)

      const response = await fetch(`${HF_API_URL}/breach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          day: currentDay,   // FIX-03: now sends 1 on Day 1, not 0
          code: code
        })
      })

      const data = await response.json()
      const verdict = data.verdict

      setTerminalOutput(`[${new Date().toLocaleTimeString()}] ${verdict.feedback}`)

      if (verdict.success) {
        setStatus('SUCCESS')

        // Update XP (with level-up logic)
        setXp((prev) => {
          const newXp = prev + 20
          if (newXp >= 100) {
            setLevel((l) => l + 1)
            return 0
          }
          return newXp
        })

        // FIX-02: push number, not string — keeps completedDays as number[]
        setCompletedDays((prev) => {
          const updatedDays = [...prev, currentDay]

          // Fetch the next mission after success
          fetch(`${HF_API_URL}/mission/${updatedDays.length + 1}`)
            .then((res) => res.json())
            .then((nextMission) => setMission(nextMission))
            .catch(() => {}) // silently fail — user sees current mission

          return updatedDays
        })
      } else {
        setStatus('FAILED')
      }
    } catch {
      setTerminalOutput('CRITICAL FAILURE: NEURAL LINK INTERRUPTED')
      setStatus('ERROR')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    // onAuthStateChange will reactively set user to null → AuthGate renders
  }

  // --- GATES ---
  if (isAuthLoading) return <div className="min-h-screen bg-black" />
  if (!user) return <AuthGate />

  // --- HUD ---
  return (
    <main className="min-h-screen bg-black text-green-400 p-4 md:p-8 font-mono flex flex-col gap-4 overflow-hidden">

      {/* HEADER */}
      <header className="border border-green-900 bg-zinc-950 p-4 flex justify-between items-center shadow-[0_0_15px_rgba(20,83,45,0.5)]">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tighter">PROTOCOL_314 // V.1.1.0</h1>
          <p className="text-[10px] text-green-800">AUTHORIZED ACCESS ONLY — IP: TRACKED</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs uppercase opacity-50">System_Status</div>
            <div className={`text-sm font-bold ${status === 'SUCCESS' ? 'text-blue-400' : status === 'FAILED' || status === 'ERROR' ? 'text-red-400' : 'text-green-400'}`}>
              {status}
            </div>
          </div>
          <button
            id="logout-btn"
            onClick={handleLogout}
            className="border border-red-900 px-2 py-1 text-[9px] text-red-700 hover:bg-red-900 hover:text-black transition-all uppercase font-bold"
          >
            Terminate_Session
          </button>
        </div>
      </header>

      {/* XP BAR (extracted component) */}
      <XPBar level={level} xp={xp} />

      {/* 30-DAY PROGRESS GRID */}
      <section className="border border-green-900 p-2 bg-zinc-950/50 flex flex-wrap gap-1 justify-center">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            title={`Day ${i + 1}`}
            className={`w-6 h-2 md:w-8 md:h-3 transition-colors duration-500 ${
              completedDays.includes(i + 1)   // FIX-02: now works — both are numbers
                ? 'bg-green-500 shadow-[0_0_8px_#22c55e]'
                : 'bg-zinc-900 opacity-30'
            }`}
          />
        ))}
      </section>

      {/* MISSION BRIEF — FIX-05: rendered from state, not hardcoded */}
      <div className="border border-blue-900 bg-blue-950/20 p-4 shadow-[0_0_10px_rgba(30,58,138,0.4)]">
        <div className="text-[10px] text-blue-400 font-bold mb-1">
          CURRENT_MISSION // DAY_{String(completedDays.length + 1).padStart(2, '0')}
        </div>
        <h3 className="text-lg font-black text-blue-300 italic uppercase tracking-tighter">
          {mission?.title ?? 'LOADING_MISSION...'}
        </h3>
        <p className="text-xs text-blue-200/70 mt-1 leading-tight">
          {mission?.task ?? 'Establishing link to Oracle...'}
        </p>
      </div>

      {/* MAIN CONSOLE */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 flex-grow overflow-hidden">

        {/* CODE INPUT */}
        <div className="lg:col-span-3 flex flex-col gap-2 h-full">
          <div className="bg-green-950/20 border-x border-t border-green-900 px-3 py-1 text-[10px] text-green-600">
            &gt; SOURCE_ENTRY_TERMINAL
          </div>
          <textarea
            id="code-input"
            className="w-full flex-grow bg-black border border-green-900 p-4 text-green-500 focus:border-green-400 outline-none transition-all resize-none font-mono text-sm shadow-inner min-h-[300px]"
            placeholder="Write your Python script here..."
            spellCheck="false"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button
            id="breach-btn"
            onClick={handleBreach}
            disabled={status === 'BREACHING'}
            className="bg-green-600 hover:bg-green-400 disabled:bg-zinc-800 disabled:cursor-not-allowed text-black font-black p-4 uppercase transition-all hover:tracking-[0.2em] active:scale-95"
          >
            {status === 'BREACHING' ? 'EXECUTING...' : 'INITIATE_BREACH'}
          </button>
        </div>

        {/* TERMINAL OUTPUT (extracted component) */}
        <Terminal output={terminalOutput} mounted={mounted} />

      </div>
    </main>
  )
}