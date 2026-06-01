'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  // Demo seller login — just signs in with the pre-created demo account
  const handleDemoLogin = async () => {
    setLoading(true)
    setError('')
    try {
      const supabase = createClient()
      const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email: 'demo@seller.com',
        password: '1234',
      })
      if (signInErr) throw signInErr

      // Back-fill profile if missing
      const userId = signInData?.user?.id
      if (userId) {
        const { error: profErr } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', userId)
          .single()
        if (profErr && profErr.code === 'PGRST116') {
          await supabase.from('profiles').insert({
            id: userId,
            name: 'Demo Seller',
            phone: '',
            role: 'seller'
          } as any)
        }
      }

      router.push('/dashboard')
      router.refresh()
    } catch (e) {
      console.error('Demo login failed:', e)
      setError('Demo login failed. Make sure demo@seller.com / 1234 exists in Supabase Auth (auto-confirmed), then retry.')
    } finally {
      setLoading(false)
    }
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const supabase = createClient()
      const { error: signInErr, data: signInData } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (signInErr) {
        setError(signInErr.message)
        setLoading(false)
        console.error('Login error:', signInErr)
        return
      }
      const userId = signInData?.user?.id
      if (userId) {
        const { error: profErr } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', userId)
          .single()
        if (profErr && profErr.code === 'PGRST116') {
          await supabase.from('profiles').insert({
            id: userId,
            name: '',
            phone: '',
            role: 'seller'
          } as any)
        } else if (profErr) {
          console.error('Profile lookup error:', profErr)
        }
      }
      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/15 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-fuchsia-600/15 rounded-full blur-[120px]" />

      <div className="w-full max-w-md p-8 glass-card rounded-2xl border border-slate-800 space-y-6 z-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent font-sans">
            Welcome to SocialSeller
          </h2>
          <p className="text-sm text-slate-400">
            Log in to manage your facebook orders & payments
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ayesha@boutique.com"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800/80 rounded-xl focus:border-violet-500 focus:outline-none text-slate-200 placeholder-slate-600 text-sm transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800/80 rounded-xl focus:border-violet-500 focus:outline-none text-slate-200 placeholder-slate-600 text-sm transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl text-sm shadow-md hover:shadow-violet-600/10 transition-all duration-200"
          >
            {loading ? 'Processing...' : 'Sign In with Password'}
          </button>
        </form>

        <div className="relative flex py-2 items-center text-xs text-slate-500 justify-center">
          <div className="flex-grow border-t border-slate-800"></div>
          <span className="flex-shrink mx-4">OR Sandbox Test Bypass</span>
          <div className="flex-grow border-t border-slate-800"></div>
        </div>

        <button
          onClick={handleDemoLogin}
          disabled={loading}
          className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl text-sm border border-slate-700/80 transition-all duration-150"
        >
          🚀 Instant Demo Quickstart
        </button>
      </div>
    </main>
  )
}