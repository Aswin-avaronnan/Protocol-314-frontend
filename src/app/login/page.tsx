'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) alert(error.message)
    else alert('Check your email for the login link!')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-black text-green-500 flex flex-col items-center justify-center font-mono">
      <h1 className="text-4xl mb-8 animate-pulse">PROTOCOL_314: LOGIN</h1>
      <form onSubmit={handleLogin} className="border border-green-500 p-8 flex flex-col gap-4">
        <input 
          type="email" 
          placeholder="ENTER_EMAIL_FOR_ACCESS" 
          className="bg-black border-b border-green-500 p-2 outline-none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button className="bg-green-900 hover:bg-green-700 p-2 text-black font-bold uppercase transition-all">
          {loading ? 'INITIALIZING...' : 'ESTABLISH_LINK'}
        </button>
      </form>
    </div>
  )
}