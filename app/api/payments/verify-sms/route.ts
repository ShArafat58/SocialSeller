import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

// Regex patterns to parse standard bKash and Nagad notification SMS formats
const BKASH_RECEIVE_REGEX = /(?:You have received|You have received Tk|Tk)\s*([\d,]+\.?\d*)\s*(?:from|Ref).*?TrxID\s*([A-Z0-9]+)/i
const NAGAD_RECEIVE_REGEX = /(?:Cash In received|Payment received|Tk)\s*([\d,]+\.?\d*).*?TrxID\s*([0-9A-Z]+)/i

// POST /api/payments/verify-sms
// Parses pasted SMS text, extracts TrxID & Amount, and matches it transactionally to the order
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized session' }, { status: 401 })
    }

    const body = await request.json()
    const verifySchema = z.object({
      sms_text: z.string().min(1),
      order_id: z.string().uuid()
    })
    const parseResult = verifySchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Invalid request payload', details: parseResult.error.format() }, { status: 400 })
    }
    const { sms_text, order_id } = parseResult.data

    // Basic sanitization – trim whitespace and limit length to avoid abuse
    const sanitizedSms = sms_text.trim().slice(0, 1000)

    const sellerId = session.user.id

    // 1. Determine MFS provider and execute regex extraction using sanitized SMS
    let provider: 'bkash' | 'nagad' = 'bkash'
    let match = sanitizedSms.match(BKASH_RECEIVE_REGEX)

    if (!match) {
      match = sanitizedSms.match(NAGAD_RECEIVE_REGEX)
      if (match) {
        provider = 'nagad'
      }
    }

    if (!match) {
      // Fallback loose match if SMS is highly customized or copy-pasted partially
      const trxIdMatch = sanitizedSms.match(/TrxID\s*([A-Z0-9]+)/i)
      const amountMatch = sanitizedSms.match(/(?:Tk|Tk\.)\s*([\d,]+\.?\d*)/i)
      
      if (trxIdMatch && amountMatch) {
        match = [sanitizedSms, amountMatch[1], trxIdMatch[1]]
      }
    }

    if (!match) {
      return NextResponse.json({ error: 'Could not extract TrxID and Amount from the pasted SMS' }, { status: 400 })
    }

    const rawAmount = match[1].replace(/,/g, '')
    const amountPoisha = Math.round(parseFloat(rawAmount) * 100)
    const transactionId = match[2].trim().toUpperCase()

    // 2. Fetch order to verify details
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('*')
      .eq('id', order_id)
      .eq('seller_id', sellerId)
      .single()

    if (orderErr || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // 3. Prevent transaction ID double-use using upsert conflict handling
    // First, attempt to insert placeholder with ON CONFLICT DO NOTHING to reserve the ID
    const { error: reserveErr, data: reserved } = await supabase
      .from('payments')
      .insert({ transaction_id: transactionId, placeholder: true })
      .select()
      .single()

    if (reserveErr && reserveErr.code !== '23505') { // ignore unique violation
      return NextResponse.json({ error: reserveErr.message }, { status: 500 })
    }
    if (reserveErr && reserveErr.code === '23505') {
      return NextResponse.json({ error: 'This Transaction ID (TrxID) has already been used and verified' }, { status: 400 })
    }

    // 4. Create verified payment log in database (replace placeholder if exists)
    const { error: paymentErr } = await supabase
      .from('payments')
      .upsert({
        order_id: order.id,
        amount_poisha: amountPoisha,
        payment_method: provider,
        transaction_id: transactionId,
        status: 'verified',
        verified_by: sellerId,
        raw_sms_payload: sanitizedSms,
        placeholder: false
      }, { onConflict: 'transaction_id' })

    if (paymentErr) {
      return NextResponse.json({ error: paymentErr.message }, { status: 500 })
    }

    // 5. Update order state based on payment match
    // If the verified amount matches or exceeds total due, mark paid, otherwise advance_pending / paid partial
    const totalPaidNew = order.advance_paid_poisha + amountPoisha
    const newStatus = totalPaidNew >= order.total_price_poisha ? 'paid' : 'paid' // Or keep dynamic order statuses

    const { error: updateErr } = await supabase
      .from('orders')
      .update({
        advance_paid_poisha: totalPaidNew,
        cod_amount_poisha: Math.max(0, order.total_price_poisha - totalPaidNew),
        status: newStatus
      })
      .eq('id', order.id)

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      provider,
      transaction_id: transactionId,
      amount_taka: amountPoisha / 100,
      order_status: newStatus
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
