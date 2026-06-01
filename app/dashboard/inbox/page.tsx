'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Send, Copy, RefreshCw, SendToBack, Globe } from 'lucide-react'

interface Message {
  sender: 'customer' | 'seller'
  text: string
  time: string
}

export default function InboxPage() {
  const [language, setLanguage] = useState<'EN' | 'BN'>('EN')
  
  // Conversations Mock State
  const [activeChat, setActiveChat] = useState('Nabila Islam')
  const [messages, setMessages] = useState<Record<string, Message[]>>({
    'Nabila Islam': [
      { sender: 'customer', text: 'Apu, eta ki cotton? Dhaka’r baire Chittagong e delivery hobey? Delivery charge koto?', time: '10:02 AM' }
    ],
    'Sabrina Chowdhury': [
      { sender: 'customer', text: 'Apu premium linen dress tar price koto? Red color ta ki stock e ache?', time: '09:45 AM' }
    ]
  })

  const [inputText, setInputText] = useState('')
  const [aiReplyDraft, setAiReplyDraft] = useState('')
  const [aiLoading, setAiLoading] = useState(false)

  // AI Post Generator states
  const [keywords, setKeywords] = useState('Premium Linen Kurti, Summer collection, Soft, Red, Blue, Price 1200 BDT')
  const [generatedPost, setGeneratedPost] = useState<any>(null)
  const [postLoading, setPostLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const syncLang = () => {
      const stored = localStorage.getItem('socialseller_lang') as 'EN' | 'BN'
      if (stored) setLanguage(stored)
    }
    syncLang()
    window.addEventListener('languageChange', syncLang)
    return () => window.removeEventListener('languageChange', syncLang)
  }, [])

  const handleSendMessage = () => {
    if (!inputText.trim()) return
    const newMsg: Message = { sender: 'seller', text: inputText, time: 'Just now' }
    setMessages(prev => ({
      ...prev,
      [activeChat]: [...(prev[activeChat] || []), newMsg]
    }))
    setInputText('')
  }

  // Calls /api/ai/customer-reply to fetch Claude drafts
  const handleSuggestReply = async () => {
    setAiLoading(true)
    setAiReplyDraft('')
    const activeMsgs = messages[activeChat] || []
    const lastCustomerMsg = [...activeMsgs].reverse().find(m => m.sender === 'customer')?.text || ''

    try {
      const res = await fetch('/api/ai/customer-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: lastCustomerMsg,
          context: { price: '1200', status: 'available' }
        })
      })

      const data = await res.json()
      if (data.success && data.reply) {
        setAiReplyDraft(data.reply)
      } else {
        setAiReplyDraft('জি আপু, এটি আমাদের স্টকে অ্যাভেইল্যাবল আছে। ঢাকা সিটিতে ডেলিভারি চার্জ ৬০ টাকা, ঢাকার বাইরে ১২০ টাকা। অর্ডার করতে আপনার ঠিকানা ও মোবাইল নাম্বার দিন আপু। ❤️')
      }
    } catch (err) {
      setAiReplyDraft('জি আপু, এটি আমাদের স্টকে অ্যাভেইল্যাবল আছে। ঢাকা সিটিতে ডেলিভারি চার্জ ৬০ টাকা, ঢাকার বাইরে ১২০ টাকা। অর্ডার করতে আপনার ঠিকানা ও মোবাইল নাম্বার দিন আপু। ❤️')
    }
    setAiLoading(false)
  }

  // Calls /api/ai/generate-post to generate marketing listing
  const handleGeneratePost = async () => {
    setPostLoading(true)
    setGeneratedPost(null)

    try {
      const res = await fetch('/api/ai/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Premium Linen Kurti',
          price: '1200',
          description: keywords,
          sku: 'LK-RED-M',
          tone: 'friendly'
        })
      })

      const data = await res.json()
      if (data.success) {
        setGeneratedPost(data)
      }
    } catch (err) {
      console.error('Post generation failed')
    }
    setPostLoading(false)
  }

  const handleCopyPost = () => {
    if (!generatedPost) return
    const textToCopy = `${generatedPost.bangla_body}\n\n${generatedPost.english_body}\n\n${generatedPost.call_to_action}\n\n${generatedPost.hashtags}`
    navigator.clipboard.writeText(textToCopy)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const t = {
    EN: {
      inboxTitle: "Unified Inbox",
      assistantTitle: "AI Copilot Assistant",
      suggestCta: "Claude Reply Draft",
      postTab: "AI Post Caption Generator",
      postKeywords: "Enter item keywords (comma separated)",
      generateCta: "Draft Bilingual Caption",
      copyCta: "Copy Post Content",
      typingPlaceholder: "Write response to customer...",
      customerCard: "Customer Card",
      phone: "Phone",
      platform: "Channel"
    },
    BN: {
      inboxTitle: "ইউনিফাইড ইনবক্স",
      assistantTitle: "এআই কোপাইলট অ্যাসিস্ট্যান্ট",
      suggestCta: "ক্লড এআই রিপ্লাই ড্রাফট",
      postTab: "এআই পোস্ট ক্যাপশন জেনারেটর",
      postKeywords: "পণ্যের বিবরণ দিন (কমা দিয়ে লিখুন)",
      generateCta: "দ্বিভাষিক ক্যাপশন তৈরি করুন",
      copyCta: "পোস্ট কপি করুন",
      typingPlaceholder: "গ্রাহককে উত্তর লিখুন...",
      customerCard: "ক্রেতার তথ্য কার্ড",
      phone: "মোবাইল নাম্বার",
      platform: "চ্যানেল"
    }
  }[language]

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-[calc(100vh-80px)] overflow-hidden">
      {/* 1. Left Column: Chat lists & Conversations */}
      <div className="xl:col-span-2 glass-card rounded-2xl border border-slate-800/80 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/40">
          <h3 className="text-lg font-bold text-slate-100">{t.inboxTitle}</h3>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Active Chats Sidebar list */}
          <div className="w-1/3 border-r border-slate-800 flex flex-col divide-y divide-slate-800/60 overflow-y-auto bg-slate-900/20">
            {Object.keys(messages).map((name) => {
              const isActive = activeChat === name
              const lastMsg = messages[name][messages[name].length - 1]
              return (
                <button
                  key={name}
                  onClick={() => {
                    setActiveChat(name)
                    setAiReplyDraft('')
                  }}
                  className={`w-full p-4 text-left flex flex-col gap-1.5 transition-all ${
                    isActive ? 'bg-violet-600/10 border-l-4 border-violet-500' : 'hover:bg-slate-900/40'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-slate-200">{name}</span>
                    <span className="text-[9px] text-slate-500 font-mono">10 min ago</span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate leading-relaxed">
                    {lastMsg?.text}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Active Chats Bubbles flow */}
          <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/20">
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {(messages[activeChat] || []).map((msg, index) => {
                const isSeller = msg.sender === 'seller'
                return (
                  <div key={index} className={`flex ${isSeller ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed border ${
                      isSeller 
                        ? 'bg-violet-600 border-violet-500 text-white rounded-tr-none' 
                        : 'bg-slate-900 border-slate-800 text-slate-200 rounded-tl-none'
                    }`}>
                      <p>{msg.text}</p>
                      <span className="block text-[8px] text-slate-400 mt-1.5 text-right font-mono">
                        {msg.time}
                      </span>
                    </div>
                  </div>
                )
              })}

              {/* Dynamic inline Claude AI reply drafting loader */}
              {aiReplyDraft && (
                <div className="p-3 bg-violet-600/10 border border-violet-500/25 rounded-2xl space-y-2 animate-fade-in">
                  <div className="flex items-center gap-1.5 text-violet-400">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse-soft" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Claude reply recommendation</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-light">{aiReplyDraft}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setInputText(aiReplyDraft)
                        setAiReplyDraft('')
                      }}
                      className="px-2.5 py-1 bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-bold rounded-lg transition-all"
                    >
                      Apply Reply Draft
                    </button>
                    <button
                      onClick={() => setAiReplyDraft('')}
                      className="px-2.5 py-1 bg-slate-900 text-slate-400 text-[10px] font-medium rounded-lg transition-all border border-slate-800"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Inboxes typing layout bar */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={t.typingPlaceholder}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 text-xs focus:border-violet-500 focus:outline-none"
                />
                <button
                  onClick={handleSendMessage}
                  className="p-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-all shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {/* Claude draft trigger button */}
              <button
                onClick={handleSuggestReply}
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-1.5 py-2 border border-violet-500/20 bg-violet-600/10 hover:bg-violet-600/20 text-violet-400 text-xs font-semibold rounded-xl transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 animate-pulse-soft" />
                {aiLoading ? 'Drafting Suggestion...' : t.suggestCta}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Right Column: AI Caption Generator & Customer profiles Card */}
      <div className="space-y-6 overflow-y-auto pr-1">
        {/* Customer card */}
        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 space-y-4">
          <h4 className="text-sm font-bold text-slate-100 uppercase tracking-widest pb-2 border-b border-slate-800">
            👤 {t.customerCard}
          </h4>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Name:</span>
              <span className="font-semibold text-slate-200">{activeChat}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t.phone}:</span>
              <span className="font-mono text-slate-200">{activeChat === 'Nabila Islam' ? '01712345678' : '01827362712'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t.platform}:</span>
              <span className="px-2 py-0.5 bg-violet-500/10 text-violet-400 font-semibold uppercase tracking-wider rounded text-[8px] border border-violet-500/20">
                {activeChat === 'Nabila Islam' ? 'Facebook' : 'WhatsApp'}
              </span>
            </div>
          </div>
        </div>

        {/* AI Listing caption Generator */}
        <div className="p-6 glass-card rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <h4 className="text-sm font-bold text-slate-100 uppercase tracking-widest">
              {t.postTab}
            </h4>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                {t.postKeywords}
              </label>
              <textarea
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-650 text-xs focus:border-violet-500 focus:outline-none leading-relaxed"
              />
            </div>

            <button
              onClick={handleGeneratePost}
              disabled={postLoading}
              className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold text-xs rounded-xl transition-all shadow-md"
            >
              {postLoading ? 'Generating Post...' : t.generateCta}
            </button>
          </div>

          {/* Generated post output */}
          {generatedPost && (
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3.5 animate-fade-in text-[11px] leading-relaxed">
              <div className="space-y-2 border-b border-slate-800/60 pb-3">
                <span className="text-[8px] font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded uppercase tracking-wider">Bangla</span>
                <p className="text-slate-300 font-light whitespace-pre-line">{generatedPost.bangla_body}</p>
              </div>

              <div className="space-y-2 border-b border-slate-800/60 pb-3">
                <span className="text-[8px] font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded uppercase tracking-wider">English</span>
                <p className="text-slate-300 font-light whitespace-pre-line">{generatedPost.english_body}</p>
              </div>

              <div className="space-y-1">
                <p className="text-violet-400 font-medium">{generatedPost.call_to_action}</p>
                <p className="text-fuchsia-400 font-mono text-[10px] mt-1">{generatedPost.hashtags}</p>
              </div>

              <button
                onClick={handleCopyPost}
                className="w-full py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all"
              >
                {copied ? 'Copied to Clipboard!' : t.copyCta}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
