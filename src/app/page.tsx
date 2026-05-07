'use client'
import { useState, useEffect } from 'react'


export default function CyberDeck() {
  // --- 1. STATE DECLARATIONS ---
  const [code, setCode] = useState('')
  const [status, setStatus] = useState('IDLE')
  const [terminalOutput, setTerminalOutput] = useState('READY FOR BREACH...')
  const [level, setLevel] = useState(0)
  const [xp, setXp] = useState(0)
  const [completedDays, setCompletedDays] = useState<number[]>([])
  
  // ADD THIS: Fixes the Red Hydration Error
  const [mounted, setMounted] = useState(false)

  const HF_API_URL = "https://aswinav-protocol-314-backend.hf.space"

  // --- 2. THE MOUNT & FETCH LOGIC ---
  useEffect(() => {
    setMounted(true) // Signals that the browser is ready

    const fetchProgress = async () => {
      setTerminalOutput("SYNCING WITH NEURAL ARCHIVES...")
      try {
        const response = await fetch(`${HF_API_URL}/profile/hacker_01`)
        
        // This will stop throwing the error if the backend isn't updated yet
        if (!response.ok) {
           console.warn("Backend route not found. PUSH main.py to Hugging Face!");
           setTerminalOutput("LOCAL_MODE: ARCHIVE CONNECTION PENDING...")
           return; 
        }
        
        const data = await response.json()
        setLevel(data.level || 1)
        setXp(data.xp || 0)
        setCompletedDays(data.completed_days || [])
        setTerminalOutput("SYNC_COMPLETE. WELCOME BACK, OPERATIVE.")
      } catch (err) {
        setTerminalOutput("OFFLINE_MODE: RUNNING ON CACHED DATA.")
      }
    }

    fetchProgress()
  }, [])
  const handleBreach = async () => {
    setStatus('BREACHING...')
    setTerminalOutput("UPLOADING SCRIPTS TO NEURAL CORE...")
    
    try {
      const response = await fetch(HF_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: "hacker_01",
          day: completedDays.length,
          code: code
        })
      })
      const data = await response.json()
      
      // Parse the JSON inside the verdict string
      const parsedVerdict = JSON.parse(data.verdict)
      setTerminalOutput(parsedVerdict.feedback)
      
      if (parsedVerdict.success) {
        setStatus('SUCCESS')
        setXp((prev) => (prev + 20) % 100)
        if (xp >= 80) setLevel(l => l + 1)
      } else {
        setStatus('FAILED')
      }
    } catch (err) {
      setTerminalOutput("CRITICAL FAILURE: NEURAL LINK INTERRUPTED")
      setStatus('ERROR')
    }
  }

  return (
    <main className="min-h-screen bg-black text-green-400 p-4 md:p-8 font-mono flex flex-col gap-4 overflow-hidden">
      
      {/* HEADER HUD */}
      <header className="border border-green-900 bg-zinc-950 p-4 flex justify-between items-center shadow-[0_0_15px_rgba(20,83,45,0.5)]">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tighter">PROTOCOL_314 // V.1.0.2</h1>
          <p className="text-[10px] text-green-800">AUTHORIZED ACCESS ONLY - IP: TRACKED</p>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase opacity-50">System_Status</div>
          <div className={`text-sm font-bold ${status === 'SUCCESS' ? 'text-blue-400' : 'text-green-400'}`}>
            {status}
          </div>
        </div>
      </header>

      {/* PROGRESS TRACKER */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-1 border border-green-900 p-4 bg-zinc-950">
          <div className="text-[10px] text-green-800 mb-2 font-bold">USER_RANK</div>
          <div className="text-3xl font-black italic">LVL.0{level}</div>
        </div>
        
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
              <div className="w-full h-full animate-[pulse_2s_infinite] bg-white/20"></div>
            </div>
          </div>
        </div>
      </section>

      {/* THE 30-DAY GRID */}
      <section className="border border-green-900 p-2 bg-zinc-950/50 flex flex-wrap gap-1 justify-center">
        {Array.from({ length: 30 }).map((_, i) => (
          <div 
            key={i}
            className={`w-6 h-2 md:w-8 md:h-3 transition-colors duration-500 ${
              completedDays.includes(i + 1) 
              ? "bg-green-500 shadow-[0_0_8px_#22c55e]" 
              : "bg-zinc-900 opacity-30"
            }`}
          />
        ))}
      </section>

      {/* MAIN CONSOLE */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 flex-grow overflow-hidden">
        
        {/* CODE INPUT */}
        <div className="lg:col-span-3 flex flex-col gap-2 h-full">
          <div className="bg-green-950/20 border-x border-t border-green-900 px-3 py-1 text-[10px] text-green-600">
            &gt; SOURCE_ENTRY_TERMINAL
          </div>
          <textarea 
            className="w-full flex-grow bg-black border border-green-900 p-4 text-green-500 focus:border-green-400 outline-none transition-all resize-none font-mono text-sm shadow-inner"
            placeholder="Write your Python script here..."
            spellCheck="false"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button 
            onClick={handleBreach}
            disabled={status === 'BREACHING'}
            className="bg-green-600 hover:bg-green-400 disabled:bg-zinc-800 text-black font-black p-4 uppercase transition-all hover:tracking-[0.2em] active:scale-95"
          >
            {status === 'BREACHING' ? 'EXECUTING...' : 'INITIATE_BREACH'}
          </button>
        </div>

        {/* FEEDBACK TERMINAL */}
        <div className="lg:col-span-2 flex flex-col gap-2 h-full">
          <div className="bg-zinc-900 border-x border-t border-green-900 px-3 py-1 text-[10px] text-green-600 font-bold">
            &gt; ORACLE_RESPONSE_FEED
          </div>
          <div className="w-full flex-grow bg-black border border-green-900 p-6 overflow-y-auto shadow-inner relative">
            {/* Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>
            <div className="text-sm md:text-base leading-relaxed relative z-10">
              <span className="text-green-800 italic mr-2">[{new Date().toLocaleTimeString()}]</span>
              {terminalOutput}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}