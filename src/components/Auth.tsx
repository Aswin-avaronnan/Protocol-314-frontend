'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AuthGate() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('SYSTEM_IDLE: AWAITING_INPUT...')

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('ENCRYPTING_CREDENTIALS...')

    try {
      if (isRegistering) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { whatsapp: phone }
          }
        })
        if (error) throw error
        setIsSubmitted(true)
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setMessage('IDENTITY_CONFIRMED. OPENING_DECK...')
        // Auth state change is handled by onAuthStateChange in page.tsx — no reload needed
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      setMessage(`CRITICAL_ERROR: ${msg.toUpperCase()}`)
      setLoading(false)
    }
  }

  // --- SUCCESS PAGE (after signup) ---
  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 font-mono relative">
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] z-50" />
        <div className="w-full max-w-md border border-green-900 bg-zinc-950 p-8 shadow-[0_0_30px_rgba(20,83,45,0.3)] text-center">
          <h2 className="text-2xl font-black text-green-400 italic mb-4">TRANSMISSION_SENT</h2>
          <p className="text-sm text-green-600 mb-6 leading-relaxed">
            A verification link has been dispatched to{' '}
            <span className="text-green-400">{email}</span>.{' '}
            Confirm the handshake in your inbox to initialize your neural link.
          </p>
          <button
            onClick={() => { setIsSubmitted(false); setIsRegistering(false) }}
            className="text-[10px] text-green-900 hover:text-green-400 underline uppercase tracking-widest"
          >
            Return to Login Gate
          </button>
        </div>
      </div>
    )
  }

  // --- MAIN AUTH FORM ---
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 font-mono relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] z-50 animate-pulse" />

      <div className="w-full max-w-md border border-green-900 bg-zinc-950 p-8 shadow-[0_0_30px_rgba(20,83,45,0.3)] relative z-10">
        <div className="mb-6">
          <h2 className="text-2xl font-black text-green-400 italic tracking-tighter uppercase">
            {isRegistering ? 'New_Recruit_Registration' : 'Neural_Gate_V3.0'}
          </h2>
          <p className="text-[10px] text-green-700 mt-1 uppercase tracking-widest">{message}</p>
        </div>

        <form onSubmit={handleAuth} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-green-800 ml-1">USER_ID (EMAIL)</label>
            <input
              id="auth-email"
              type="email"
              placeholder="hacker@protocol314.io"
              className="bg-black border border-green-900 p-3 text-green-500 outline-none focus:border-green-400 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-green-800 ml-1">ACCESS_KEY</label>
            <input
              id="auth-password"
              type="password"
              placeholder="••••••••"
              className="bg-black border border-green-900 p-3 text-green-500 outline-none focus:border-green-400 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegistering && (
            <div className="flex flex-col gap-1">
              <label className="text-[9px] text-green-800 ml-1">WHATSAPP_REMINDERS (Optional)</label>
              <input
                id="auth-phone"
                type="tel"
                placeholder="+91..."
                className="bg-black border border-green-900 p-3 text-green-500 outline-none focus:border-green-400 text-sm"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          )}

          <button
            id="auth-submit"
            type="submit"
            disabled={loading}
            className="mt-4 bg-green-600 p-3 text-black font-bold uppercase hover:bg-green-400 transition-all shadow-[0_0_15px_rgba(34,197,94,0.4)] active:scale-95"
          >
            {loading ? 'EXECUTING...' : isRegistering ? 'Create_Account' : 'Initiate_Breach'}
          </button>
        </form>

        <button
          id="auth-toggle"
          onClick={() => setIsRegistering(!isRegistering)}
          className="mt-6 text-[10px] text-green-900 hover:text-green-400 underline uppercase block mx-auto tracking-widest"
        >
          {isRegistering ? 'Already registered? Login' : 'No credentials? Join the protocol'}
        </button>
      </div>
    </div>
  )
}