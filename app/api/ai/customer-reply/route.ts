import { NextRequest, NextResponse } from 'next/server'
import { getClaudeClient } from '@/lib/claude'
import { logError } from '@/lib/logger'
import { checkRateLimit } from '@/lib/rateLimit'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

// Define request schema
const CustomerReplySchema = z.object({
  message: z.string().min(1),
  context: z.object({
    price: z.preprocess((val) => Number(val), z.number().positive()).optional(),
    status: z.string().optional()
  }).optional()
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id ?? 'anonymous'

    // Rate limiting
    const allowed = await checkRateLimit(userId, '/api/ai/customer-reply')
    if (!allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const parseResult = CustomerReplySchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Invalid request', details: parseResult.error.format() }, { status: 400 })
    }
    const { message, context } = parseResult.data

    const price = context?.price?.toString() || '1200'
    const status = context?.status || 'available'

    const prompt = `
      You are a polite, helpful customer service assistant for "SocialSeller".
      The customer sent this query in mixed Bangla-English (Banglish) or pure Bangla/English:
      "${message}"

      Context:
      - Product Price: ${price} BDT
      - Stock Availability: ${status}
      - Delivery Fees: 60 BDT inside Dhaka, 120 BDT outside Dhaka

      Instructions:
      Draft a friendly, highly polite reply in natural Bangla (mixed with common English words where appropriate - "Banglish") answering their questions accurately. 
      Use respectful words like "আপু" (sister) or "ভাইয়া" (brother) depending on the colloquial context.
      Keep the reply concise (max 3 sentences).
      Return your output strictly as a JSON object with one key: "reply".
      Do not include any extra markdown formatting or conversational text outside the JSON block.
    `

    let generatedJSON = null
    try {
      const claude = getClaudeClient()
      const response = await claude.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 500,
        temperature: 0.5,
        messages: [{ role: 'user', content: prompt }]
      })
      const rawText = response.content[0].type === 'text' ? response.content[0].text : ''
      const jsonStart = rawText.indexOf('{')
      const jsonEnd = rawText.lastIndexOf('}')
      if (jsonStart !== -1 && jsonEnd !== -1) {
        generatedJSON = JSON.parse(rawText.substring(jsonStart, jsonEnd + 1))
      }
    } catch (apiError) {
      console.warn('Claude API reply call failed, falling back to simulated generation:', apiError)
    }

    if (!generatedJSON) {
      const isDeliveryQuery = message.toLowerCase().includes('delivery') || message.toLowerCase().includes('charge') || message.includes('পাঠাবেন')
      const isPriceQuery = message.toLowerCase().includes('price') || message.toLowerCase().includes('dam') || message.toLowerCase().includes('কত') || message.includes('price koto')

      let replyText = 'জি আপু, ড্রেসটি আমাদের স্টকে অ্যাভেইল্যাবল আছে। ❤️'

      if (isPriceQuery) {
        replyText = `জি আপু, এটার দাম মাত্র ${price} টাকা। খুবই প্রিমিয়াম কোয়ালিটি ড্রেস!`
      }

      if (isDeliveryQuery) {
        replyText += ` ঢাকা সিটির ভেতরে ডেলিভারি চার্জ ৬০ টাকা এবং ঢাকার বাইরে ১২০ টাকা। বুকিং করতে আপনার নাম, মোবাইল নাম্বার এবং পূর্ণাঙ্গ ঠিকানা দিন আপু.`
      } else {
        replyText += ` ঢাকা সিটিতে ডেলিভারি চার্জ ৬০ টাকা এবং বাইরে ১২০ টাকা। অর্ডার করতে চাইলে আপনার মোবাইল নাম্বার এবং ঠিকানাটি পাঠিয়ে দিন আপু.`
      }

      generatedJSON = { reply: replyText }
    }

    return NextResponse.json({ success: true, ...generatedJSON })
  } catch (err: any) {
    // Log error
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      const userId = user?.id ?? 'anonymous'
      await logError(userId, '/api/ai/customer-reply', err)
    } catch { /* ignore logging failures */ }
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
