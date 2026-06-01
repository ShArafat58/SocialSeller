import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glow meshes */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/25 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-600/25 rounded-full blur-[120px]" />

      <div className="max-w-2xl text-center space-y-8 z-10">
        <div className="space-y-4">
          <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-full animate-pulse-soft">
            AI-Powered Social Commerce — Bangladesh
          </span>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent font-sans">
            SocialSeller
          </h1>
          <p className="text-lg md:text-xl text-slate-400 leading-relaxed font-light">
            Escaping administrative chaos. Scale your Facebook Live & WhatsApp home business with automated MFS payment checks, dynamic shipping logs, and localized Claude AI assistants.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium rounded-xl shadow-lg hover:shadow-violet-500/25 transition-all text-center tracking-wide duration-200"
          >
            Launch Merchant Panel
          </Link>
        </div>

        <div className="pt-8 border-t border-slate-800/80 grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-2xl font-bold text-slate-200">10x</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Faster Billing</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-200">0%</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Overselling</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-200">100%</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">bKash Verified</p>
          </div>
        </div>
      </div>
    </main>
  )
}
