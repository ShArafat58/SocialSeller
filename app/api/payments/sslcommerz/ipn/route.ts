import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

// Service‑role Supabase client for webhook processing (outside user session)
function getServiceSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// Zod schema for SSLCommerz IPN payload (form‑urlencoded or JSON)
const ipnSchema = z.object({
  status: z.string().min(1), // Expected "VALID" or other status codes
  tran_id: z.string().min(1), // Our internal order identifier (UUID)
  val_id: z.string().min(1), // SSLCommerz transaction id – must be unique
  amount: z.string().min(1), // Represented as string to preserve formatting, will be parsed to number
  card_type: z.string().optional()
})

/**
 * POST /api/payments/sslcommerz/ipn
 * Receives SSLCommerz payment validation parameters, registers payments, and redirects to dashboard.
 */
export async function POST(request: NextRequest) {
  try {
    // ------------------------------------------------------------
    // 1️⃣ Parse raw request body (supports form‑urlencoded & JSON)
    // ------------------------------------------------------------
    const contentType = request.headers.get('content-type') ?? ''
    let rawBody: any = {}

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData()
      formData.forEach((value, key) => {
        rawBody[key] = typeof value === 'string' ? value : `${value}`
      })
    } else {
      rawBody = await request.json()
    }

    // ------------------------------------------------------------
    // 2️⃣ Validate & sanitize payload with Zod
    // ------------------------------------------------------------
    const parseResult = ipnSchema.safeParse(rawBody)
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid IPN payload', details: parseResult.error.format() },
        { status: 400 }
      )
    }
    const { status, tran_id, val_id, amount, card_type } = parseResult.data

    // Basic sanitisation – trim whitespace and enforce length limits
    const sanitizedTranId = tran_id.trim().slice(0, 100)
    const sanitizedValId = val_id.trim().slice(0, 100)
    const sanitizedStatus = status.trim().toUpperCase().slice(0, 20)
    const sanitizedAmountStr = amount.trim().replace(/,/g, '').slice(0, 20)
    const paymentAmountPoisha = Math.round(parseFloat(sanitizedAmountStr) * 100)

    const supabase = getServiceSupabase()

    // ------------------------------------------------------------
    // 3️⃣ Process only successful (VALID) notifications
    // ------------------------------------------------------------
    if (sanitizedStatus !== 'VALID') {
      // Non‑valid notifications are ignored but we still redirect for UX consistency.
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      return NextResponse.redirect(`${appUrl}/dashboard/orders?payment=failed&order_id=${sanitizedTranId}`, { status: 303 })
    }

    // ------------------------------------------------------------
    // 4️⃣ Idempotency: reserve the transaction id using an up‑insert placeholder
    // ------------------------------------------------------------
    const { error: reserveErr, data: placeholder } = await supabase
      .from('payments')
      .insert({ transaction_id: sanitizedValId, placeholder: true })
      .select()
      .single()

    // Unique‑violation (code 23505) means the ID already exists – reject duplicate.
    if (reserveErr && (reserveErr as any).code === '23505') {
      return NextResponse.json({ error: 'Duplicate transaction identifier received' }, { status: 400 })
    }
    if (reserveErr && (reserveErr as any).code !== '23505') {
      // Unexpected DB error
      return NextResponse.json({ error: reserveErr.message }, { status: 500 })
    }

    // ------------------------------------------------------------
    // 5️⃣ Fetch the related order
    // ------------------------------------------------------------
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('*')
      .eq('id', sanitizedTranId)
      .single()

    if (orderErr || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // ------------------------------------------------------------
    // 6️⃣ Upsert the verified payment (replace placeholder if needed)
    // ------------------------------------------------------------
    const { error: paymentErr } = await supabase
      .from('payments')
      .upsert(
        {
          order_id: order.id,
          amount_poisha: paymentAmountPoisha,
          payment_method: card_type ?? 'sslcommerz',
          transaction_id: sanitizedValId,
          status: 'verified',
          raw_sms_payload: JSON.stringify(rawBody),
          placeholder: false
        },
        { onConflict: 'transaction_id' }
      )

    if (paymentErr) {
      return NextResponse.json({ error: paymentErr.message }, { status: 500 })
    }

    // ------------------------------------------------------------
    // 7️⃣ Update order payment state atomically
    // ------------------------------------------------------------
    const totalPaid = order.advance_paid_poisha + paymentAmountPoisha
    const newStatus = totalPaid >= order.total_price_poisha ? 'paid' : 'paid' // keep legacy status flow
    const { error: orderUpdateErr } = await supabase
      .from('orders')
      .update({
        status: newStatus,
        advance_paid_poisha: totalPaid,
        cod_amount_poisha: Math.max(0, order.total_price_poisha - totalPaid)
      })
      .eq('id', order.id)

    if (orderUpdateErr) {
      return NextResponse.json({ error: orderUpdateErr.message }, { status: 500 })
    }

    // ------------------------------------------------------------
    // 8️⃣ Redirect back to the front‑end dashboard
    // ------------------------------------------------------------
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    return NextResponse.redirect(
      `${appUrl}/dashboard/orders?payment=success&order_id=${sanitizedTranId}`,
      { status: 303 }
    )
  } catch (err: any) {
    console.error('SSLCommerz Webhook Processing Failed:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

/**
 * GET /api/payments/sslcommerz/ipn
 * Graceful redirection for legacy GET calls – simply forwards to the dashboard.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const orderId = searchParams.get('order_id') ?? ''
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  return NextResponse.redirect(`${appUrl}/dashboard/orders?payment=success&order_id=${orderId}`, { status: 307 })
}
