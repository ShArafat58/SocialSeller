'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  Package,
  Receipt,
  MessageSquare,
  Users,
  LogOut,
  Globe2
} from 'lucide-react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [storeName, setStoreName] = useState("Ayesha's Closet")
  const [language, setLanguage] = useState<'EN' | 'BN'>('EN')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedName = localStorage.getItem('socialseller_store_name')
      if (storedName) {
        setStoreName(storedName)
      }
      const storedLang = localStorage.getItem('socialseller_lang') as 'EN' | 'BN'
      if (storedLang) {
        setLanguage(storedLang)
      }
    }
  }, [])

  const handleLanguageToggle = () => {
    const nextLang = language === 'EN' ? 'BN' : 'EN'
    setLanguage(nextLang)
    if (typeof window !== 'undefined') {
      localStorage.setItem('socialseller_lang', nextLang)
      // Force trigger state sync across dashboard child views
      window.dispatchEvent(new Event('languageChange'))
    }
  }

  const handleSignOut = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch (e) {
      console.error('Sign out error:', e)
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('socialseller_demo_session')
    }
    router.push('/login')
    router.refresh()
  }

  const navItems = [
    { name: language === 'EN' ? 'Overview' : 'ওভারভিউ', path: '/dashboard', icon: LayoutDashboard },
    { name: language === 'EN' ? 'Inventory' : 'ইনভেন্টরি', path: '/dashboard/inventory', icon: Package },
    { name: language === 'EN' ? 'Orders' : 'অর্ডারসমূহ', path: '/dashboard/orders', icon: Receipt },
    { name: language === 'EN' ? 'Inbox' : 'ইনবক্স', path: '/dashboard/inbox', icon: MessageSquare },
    { name: language === 'EN' ? 'Resellers' : 'রিসেলার', path: '/dashboard/resellers', icon: Users },
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row relative">
      {/* Dynamic backdrop glows */}
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-fuchsia-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 bg-slate-900/60 border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col justify-between p-4 z-20 backdrop-blur-md">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                SocialSeller
              </h1>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">{storeName}</p>
            </div>

            <button
              onClick={handleLanguageToggle}
              className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold bg-violet-500/10 hover:bg-violet-500/20 text-violet-400 border border-violet-500/20 rounded-full transition-all"
            >
              <Globe2 className="w-3 h-3" />
              {language}
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.path
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${isActive
                    ? 'bg-violet-600/15 text-violet-400 border border-violet-500/20 shadow-inner'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-3 mt-4 text-sm font-medium text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-xl transition-all"
        >
          <LogOut className="w-4 h-4" />
          {language === 'EN' ? 'Sign Out' : 'লগ আউট'}
        </button>
      </aside>

      {/* Main dashboard screens viewport */}
      <main className="flex-1 p-6 md:p-8 z-10 overflow-y-auto max-h-screen">
        {children}
      </main>
    </div>
  )
}