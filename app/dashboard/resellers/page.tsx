'use client'

import { useState, useEffect } from 'react'
import { Users2, CheckCircle2, DollarSign, Wallet, ShieldAlert } from 'lucide-react'

interface Reseller {
  id: string
  name: string
  phone: string
  approved: boolean
  commission_percentage: number
  total_sales_poisha: number
  total_commission_poisha: number
}

export default function ResellersPage() {
  const [language, setLanguage] = useState<'EN' | 'BN'>('EN')
  const [resellers, setResellers] = useState<Reseller[]>([
    {
      id: '1',
      name: 'Tanvir Ahmed',
      phone: '01928374829',
      approved: true,
      commission_percentage: 12,
      total_sales_poisha: 2400000,
      total_commission_poisha: 288000
    },
    {
      id: '2',
      name: 'Riya Sultana',
      phone: '01512345678',
      approved: false,
      commission_percentage: 10,
      total_sales_poisha: 0,
      total_commission_poisha: 0
    }
  ])

  useEffect(() => {
    const syncLang = () => {
      const stored = localStorage.getItem('socialseller_lang') as 'EN' | 'BN'
      if (stored) setLanguage(stored)
    }
    syncLang()
    window.addEventListener('languageChange', syncLang)
    return () => window.removeEventListener('languageChange', syncLang)
  }, [])

  const handleApprove = (id: string) => {
    setResellers(prev => prev.map(r => {
      if (r.id === id) {
        return { ...r, approved: true }
      }
      return r
    }))
  }

  const t = {
    EN: {
      title: "Reseller Management",
      subtitle: "Onboard commission-based partners, track margins and settle payouts",
      commSettings: "Global Commission Settings",
      resellerList: "Partner Network",
      headers: {
        name: "Partner Information",
        approved: "Authorization Status",
        rate: "Commission Rate",
        sales: "Total Booked",
        earned: "Commission Earned",
        actions: "Actions"
      },
      btnApprove: "Approve Partner",
      btnSettled: "Paid Margin",
      globalCta: "Update Global Settings"
    },
    BN: {
      title: "রিসেলার নেটওয়ার্ক",
      subtitle: "কমিশন-ভিত্তিক পার্টনার যুক্ত করুন, মার্জিন ট্র্যাক এবং পেমেন্ট সেটেল করুন",
      commSettings: "গ্লোবাল কমিশন সেটিংস",
      resellerList: "রিসেলার নেটওয়ার্ক তালিকা",
      headers: {
        name: "রিসেলার পার্টনার",
        approved: "অনুমোদন স্ট্যাটাস",
        rate: "কমিশন হার",
        sales: "মোট বিক্রয়",
        earned: "অর্জিত কমিশন",
        actions: "অ্যাকশন"
      },
      btnApprove: "পার্টনার অনুমোদন দিন",
      btnSettled: "পেমেন্ট সম্পন্ন",
      globalCta: "সেটিংস আপডেট করুন"
    }
  }[language]

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-100 font-sans">{t.title}</h2>
          <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Resellers listing grid column */}
        <div className="lg:col-span-2 glass-card rounded-2xl border border-slate-800/80 overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-900/40">
            <h3 className="text-lg font-bold text-slate-100">{t.resellerList}</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="p-4">{t.headers.name}</th>
                  <th className="p-4">{t.headers.approved}</th>
                  <th className="p-4">{t.headers.rate}</th>
                  <th className="p-4">{t.headers.sales}</th>
                  <th className="p-4">{t.headers.earned}</th>
                  <th className="p-4 text-center">{t.headers.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-slate-300">
                {resellers.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/30 transition-all">
                    <td className="p-4">
                      <div>
                        <p className="font-semibold text-slate-200 text-xs">{r.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{r.phone}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      {r.approved ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full">
                          Pending Approval
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-bold text-violet-400">{r.commission_percentage}%</td>
                    <td className="p-4 font-bold">৳{r.total_sales_poisha / 100}</td>
                    <td className="p-4 font-bold text-emerald-400">৳{r.total_commission_poisha / 100}</td>
                    <td className="p-4 text-center">
                      {!r.approved ? (
                        <button
                          onClick={() => handleApprove(r.id)}
                          className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-lg transition-all"
                        >
                          {t.btnApprove}
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-medium">Verified Active</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Global Commission settings Sidebar panel */}
        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Wallet className="w-5 h-5 text-violet-400" />
            <h3 className="text-lg font-bold text-slate-100">{t.commSettings}</h3>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Base Commission rate (%)</label>
              <input
                type="number"
                defaultValue={10}
                required
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:border-violet-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-500 italic leading-relaxed">
                * On onboarding, new agents will automatically receive this base rate as commission on invoice sales.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md hover:shadow-violet-600/10"
            >
              {t.globalCta}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
