'use client'

import { useState, useEffect } from 'react'
import { 
  DollarSign, 
  Wallet, 
  AlertTriangle, 
  Users2,
  TrendingUp,
  Clock
} from 'lucide-react'

export default function DashboardOverview() {
  const [language, setLanguage] = useState<'EN' | 'BN'>('EN')
  
  // Dynamic bilingual mock database state
  const content = {
    EN: {
      title: "Overview Analytics",
      subtitle: "Track your sales, stock, payments, and reseller margins",
      sales: "Total Revenue",
      advances: "MFS Advances Paid",
      lowStock: "Low Stock Items",
      activeResellers: "Active Resellers",
      lowStockWarning: "Low stock alert: Linen Kurtis is under 5 pieces!",
      pendingApprovals: "Pending bKash Approvals",
      verifyCta: "Verify SMS Payment",
      recentOrders: "Recent Orders",
      orderId: "Order ID",
      customer: "Customer",
      status: "Status",
      amount: "Amount",
    },
    BN: {
      title: "ড্যাশবোর্ড অ্যানালিটিক্স",
      subtitle: "আপনার বেচাকেনা, স্টক, পেমেন্ট এবং রিসেলার মার্জিন ট্র্যাক করুন",
      sales: "মোট বিক্রয়",
      advances: "বিকাশ/নগদ অ্যাডভান্স",
      lowStock: "কম স্টক পণ্য",
      activeResellers: "সক্রিয় রিসেলার",
      lowStockWarning: "স্টক অ্যালার্ট: লিনেন কুর্তি ৫ পিসের নিচে আছে!",
      pendingApprovals: "পেন্ডিং পেমেন্ট ভেরিফিকেশন",
      verifyCta: "এসএমএস ভেরিফাই করুন",
      recentOrders: "সাম্প্রতিক অর্ডারসমূহ",
      orderId: "অর্ডার আইডি",
      customer: "ক্রেতার নাম",
      status: "স্ট্যাটাস",
      amount: "মোট টাকা",
    }
  }

  useEffect(() => {
    const syncLang = () => {
      const stored = localStorage.getItem('socialseller_lang') as 'EN' | 'BN'
      if (stored) setLanguage(stored)
    }
    syncLang()
    window.addEventListener('languageChange', syncLang)
    return () => window.removeEventListener('languageChange', syncLang)
  }, [])

  const t = content[language]

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100">{t.title}</h2>
          <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
        </div>
      </div>

      {/* Grid containing analytics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 flex items-center justify-between relative overflow-hidden group">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.sales}</p>
            <p className="text-3xl font-extrabold text-slate-100 font-sans">৳৪৫,৮০০</p>
            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
              <TrendingUp className="w-3 h-3" /> +12% this week
            </span>
          </div>
          <div className="p-3 bg-violet-600/10 rounded-xl border border-violet-500/20 text-violet-400">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 flex items-center justify-between relative overflow-hidden group">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.advances}</p>
            <p className="text-3xl font-extrabold text-slate-100 font-sans">৳১২,৬৫০</p>
            <span className="flex items-center gap-1 text-[10px] text-violet-400 font-medium">
              <Clock className="w-3 h-3" /> 8 advances today
            </span>
          </div>
          <div className="p-3 bg-violet-600/10 rounded-xl border border-violet-500/20 text-violet-400">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 flex items-center justify-between relative overflow-hidden group">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.lowStock}</p>
            <p className="text-3xl font-extrabold text-slate-100 font-sans">১ টি আইটেম</p>
            <span className="flex items-center gap-1 text-[10px] text-rose-400 font-medium">
              <AlertTriangle className="w-3 h-3" /> {t.lowStockWarning}
            </span>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20 text-rose-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 flex items-center justify-between relative overflow-hidden group">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.activeResellers}</p>
            <p className="text-3xl font-extrabold text-slate-100 font-sans">১২ জন</p>
            <span className="flex items-center gap-1 text-[10px] text-fuchsia-400 font-medium">
              6 margins paid yesterday
            </span>
          </div>
          <div className="p-3 bg-fuchsia-500/10 rounded-xl border border-fuchsia-500/20 text-fuchsia-400">
            <Users2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main dashboard body splitting logs & SMS checks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending approvals block */}
        <div className="lg:col-span-2 p-6 glass-card rounded-2xl border border-slate-800/80 space-y-4">
          <h3 className="text-lg font-bold text-slate-100">{t.recentOrders}</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="pb-3">{t.orderId}</th>
                  <th className="pb-3">{t.customer}</th>
                  <th className="pb-3">{t.status}</th>
                  <th className="pb-3 text-right">{t.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-slate-300">
                <tr>
                  <td className="py-4 font-mono text-xs">#9B38SJ2</td>
                  <td className="py-4">Nabila Islam</td>
                  <td className="py-4">
                    <span className="px-2.5 py-1 text-[10px] font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">Paid</span>
                  </td>
                  <td className="py-4 text-right font-semibold">৳১,২৬০</td>
                </tr>
                <tr>
                  <td className="py-4 font-mono text-xs">#7C83JS9</td>
                  <td className="py-4">Tasnim Jahan</td>
                  <td className="py-4">
                    <span className="px-2.5 py-1 text-[10px] font-semibold bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-full">Shipped</span>
                  </td>
                  <td className="py-4 text-right font-semibold">৳২,৪৫০</td>
                </tr>
                <tr>
                  <td className="py-4 font-mono text-xs">#8K29SJ2</td>
                  <td className="py-4">Sabrina Chowdhury</td>
                  <td className="py-4">
                    <span className="px-2.5 py-1 text-[10px] font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full">Pending</span>
                  </td>
                  <td className="py-4 text-right font-semibold">৳১,২০০</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar panel for bKash alerts check */}
        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 space-y-4">
          <h3 className="text-lg font-bold text-slate-100">{t.pendingApprovals}</h3>
          
          <div className="space-y-4">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Unmatched MFS Receipt</span>
              <p className="text-xs text-slate-400 font-mono italic leading-relaxed">
                "You have received Tk 150.00 from 01712345678. Ref: advance. TrxID 8K29SJ28S at 01/06/2026."
              </p>
              <div className="flex gap-2 pt-2">
                <button className="flex-1 py-2 text-center text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-all">
                  {t.verifyCta}
                </button>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Unmatched MFS Receipt</span>
              <p className="text-xs text-slate-400 font-mono italic leading-relaxed">
                "Nagad: Cash In received Tk 150.00 from 01827362712. TrxID 9B38SJ28A."
              </p>
              <div className="flex gap-2 pt-2">
                <button className="flex-1 py-2 text-center text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-all">
                  {t.verifyCta}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
