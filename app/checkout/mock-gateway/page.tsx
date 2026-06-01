'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { ShieldCheck, CreditCard, Smartphone, CheckCircle } from 'lucide-react'

export default function MockGateway() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('order_id') || ''
  const amount = searchParams.get('amount') || '1200'

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bkash' | 'nagad'>('bkash')
  const [processing, setProcessing] = useState(false)
  const [complete, setComplete] = useState(false)

  const handlePayment = async () => {
    setProcessing(true)

    // Formulate callback data mimicking standard SSLCommerz validation payload
    const callbackData = {
      status: 'VALID',
      tran_id: orderId,
      val_id: `MOCK_VAL_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      amount: amount,
      card_type: paymentMethod.toUpperCase()
    }

    try {
      const res = await fetch('/api/payments/sslcommerz/ipn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(callbackData)
      })

      // Since the API webhook returns a redirect header (NextResponse.redirect), we handle manual landing redirect
      setTimeout(() => {
        setComplete(true)
        setProcessing(false)
        if (typeof window !== 'undefined') {
          window.location.href = `/dashboard/orders?payment=success&order_id=${orderId}`
        }
      }, 1000)
    } catch (err) {
      setProcessing(false)
      setComplete(true)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-fuchsia-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md p-6 glass-card rounded-2xl border border-slate-800 space-y-6 z-10">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              SSLCommerz Sandbox
            </h1>
            <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">Secure Mock Payment Gateway</p>
          </div>
          <ShieldCheck className="w-8 h-8 text-violet-400" />
        </div>

        <div className="bg-slate-950/60 p-4 border border-slate-800 rounded-xl space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Order Reference:</span>
            <span className="font-mono text-slate-300">#{orderId.substring(0, 8)}...</span>
          </div>
          <div className="flex justify-between text-xs items-center">
            <span className="text-slate-500">Total Charge Amount:</span>
            <span className="text-lg font-extrabold text-slate-200">৳{amount} BDT</span>
          </div>
        </div>

        {complete ? (
          <div className="text-center py-6 space-y-3 animate-fade-in">
            <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto animate-bounce" />
            <h3 className="text-lg font-bold text-slate-200">Payment Processed Successfully!</h3>
            <p className="text-xs text-slate-400">Redirecting you back to your merchant store...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Select Payment Channel</span>
            
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setPaymentMethod('bkash')}
                className={`py-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${
                  paymentMethod === 'bkash'
                    ? 'bg-violet-600/10 border-violet-500 text-violet-400'
                    : 'border-slate-850 bg-slate-950 text-slate-500 hover:text-slate-300'
                }`}
              >
                <Smartphone className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">bKash</span>
              </button>

              <button
                onClick={() => setPaymentMethod('nagad')}
                className={`py-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${
                  paymentMethod === 'nagad'
                    ? 'bg-violet-600/10 border-violet-500 text-violet-400'
                    : 'border-slate-850 bg-slate-950 text-slate-500 hover:text-slate-300'
                }`}
              >
                <Smartphone className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Nagad</span>
              </button>

              <button
                onClick={() => setPaymentMethod('card')}
                className={`py-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${
                  paymentMethod === 'card'
                    ? 'bg-violet-600/10 border-violet-500 text-violet-400'
                    : 'border-slate-850 bg-slate-950 text-slate-500 hover:text-slate-300'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Cards</span>
              </button>
            </div>

            <button
              onClick={handlePayment}
              disabled={processing}
              className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md hover:shadow-violet-600/15"
            >
              {processing ? 'Connecting Gateway...' : `Pay Now ৳${amount}`}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
