import { NextRequest, NextResponse } from 'next/server'
import { getClaudeClient } from '@/lib/claude'
import { logError } from '@/lib/logger'
import { checkRateLimit } from '@/lib/rateLimit'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

// Define request schema
const GeneratePostSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  sku: z.string().optional(),
  price: z.preprocess((val) => Number(val), z.number().positive()),
  tone: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id ?? 'anonymous'

    // Rate limiting
    const allowed = await checkRateLimit(userId, '/api/ai/generate-post')
    if (!allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const parseResult = GeneratePostSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Invalid request', details: parseResult.error.format() }, { status: 400 })
    }
    const { title, description, sku, price, tone } = parseResult.data

    const resolvedTone = tone || 'friendly'
    const prompt = `
      Create a highly engaging, professional social media sales post for a product.
      Product Name: ${title}
      Description: ${description || 'Premium quality fabric, comfortable and trendy.'}
      SKU: ${sku || 'N/A'}
      Price: ${price} BDT
      Tone: ${resolvedTone}

      Instructions:
      Generate the copy in both Bangla and English. Make the Bangla copy sound natural, polite, and appealing to Bangladeshi buyers on Facebook.
      Ensure the price is clearly highlighted. Add standard shipping rates information (60 TK inside Dhaka, 120 TK outside Dhaka).
      Return your output strictly as a JSON object with four keys: "bangla_body", "english_body", "hashtags", and "call_to_action".
      Do not include any extra markdown formatting or conversational text outside the JSON block.
    `

    let generatedJSON = null
    try {
      const claude = getClaudeClient()
      const response = await claude.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        temperature: 0.7,
        messages: [{ role: 'user', content: prompt }]
      })
      const rawText = response.content[0].type === 'text' ? response.content[0].text : ''
      const jsonStart = rawText.indexOf('{')
      const jsonEnd = rawText.lastIndexOf('}')
      if (jsonStart !== -1 && jsonEnd !== -1) {
        generatedJSON = JSON.parse(rawText.substring(jsonStart, jsonEnd + 1))
      }
    } catch (apiError) {
      console.warn('Claude API call failed, falling back to simulated generation:', apiError)
    }

    if (!generatedJSON) {
      generatedJSON = {
        bangla_body: `🌸 আমাদের নতুন কালেকশন: ${title}! 🌸\n\nপ্রিয় আপুরা, গরমে আরামদায়ক এবং ট্রেন্ডি লুকের জন্য নিয়ে এলাম প্রিমিয়াম কোয়ালিটি ড্রেস। এটি পরতে অত্যন্ত আরামদায়ক এবং দেখতেও আকর্ষণীয়।\n\n💵 মূল্য: ${price} টাকা মাত্র!\n📍 ডেলিভারি চার্জ: ঢাকা সিটিতে ৬০ টাকা, ঢাকার বাইরে ১২০ টাকা।`,
        english_body: `🌸 New Arrival: ${title}! 🌸\n\nExperience ultimate comfort and style with our latest boutique wear. Perfect for everyday wear or social occasions.\n\n💵 Price: ${price} BDT Only!\n📍 Delivery Charge: 60 BDT inside Dhaka, 120 BDT outside Dhaka.`,
        hashtags: `#${title.replace(/\s+/g, '')} #SocialSeller #DhakaFashion #DesiBoutique #SummerCollection`,
        call_to_action: `বুকিং করতে এখনই ইনবক্সে মেসেজ করুন অথবা কমেন্ট করুন "BOOOK"! 📩`
      }
    }

    return NextResponse.json({ success: true, ...generatedJSON })
  } catch (err: any) {
    // Attempt to log error if userId available
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      const userId = user?.id ?? 'anonymous'
      await logError(userId, '/api/ai/generate-post', err)
    } catch { /* ignore logging failures */ }
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
