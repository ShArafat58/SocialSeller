import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// POST /api/payments/sslcommerz/initiate
// Initializes SSLCommerz session and returns secure payment gateway redirect url
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized session' }, { status: 401 })
    }

    const body = await request.json()
    const { order_id } = body

    if (!order_id) {
      return NextResponse.json({ error: 'Missing order_id' }, { status: 400 })
    }

    const sellerId = session.user.id

    // Fetch order to verify cost
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('*')
      .eq('id', order_id)
      .eq('seller_id', sellerId)
      .single()

    if (orderErr || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const totalTaka = order.total_price_poisha / 100

    const storeId = process.env.SSLCOMMERZ_STORE_ID
    const storePass = process.env.SSLCOMMERZ_STORE_PASSWORD

    // If store credentials are dummy or missing, direct directly to dynamic mock confirmation page!
    if (!storeId || storeId.includes('sandbox')) {
      const mockGatewayUrl = `${appUrl}/checkout/mock-gateway?order_id=${order.id}&amount=${totalTaka}`
      return NextResponse.json({ success: true, gateway_url: mockGatewayUrl })
    }

    // Official sandbox/production query parameters
    const formData = new URLSearchParams()
    formData.append('store_id', storeId)
    formData.append('store_passwd', storePass!)
    formData.append('total_amount', totalTaka.toString())
    formData.append('currency', 'BDT')
    formData.append('tran_id', order.id) // Map order uuid as transaction ID
    formData.append('success_url', `${appUrl}/api/payments/sslcommerz/ipn?status=success`)
    formData.append('fail_url', `${appUrl}/api/payments/sslcommerz/ipn?status=fail`)
    formData.append('cancel_url', `${appUrl}/api/payments/sslcommerz/ipn?status=cancel`)
    formData.append('ipn_url', `${appUrl}/api/payments/sslcommerz/ipn?status=ipn`)
    
    // Customer profile info
    formData.append('cus_name', order.shipping_name)
    formData.append('cus_email', 'customer@socialseller.xyz')
    formData.append('cus_add1', order.shipping_address)
    formData.append('cus_city', order.shipping_city)
    formData.append('cus_phone', order.shipping_phone)
    formData.append('cus_country', 'Bangladesh')

    // System parameters
    formData.append('shipping_method', 'YES')
    formData.append('product_name', 'SocialSeller Invoice')
    formData.append('product_category', 'Retail')
    formData.append('product_profile', 'general')

    const sslUrl = process.env.SSLCOMMERZ_IS_SANDBOX === 'true' 
      ? 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php'
      : 'https://securepay.sslcommerz.com/gwprocess/v4/api.php'

    const sslResponse = await fetch(sslUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString()
    })

    const sslData = await sslResponse.json()

    if (sslData.status === 'SUCCESS' && sslData.GatewayPageURL) {
      return NextResponse.json({ success: true, gateway_url: sslData.GatewayPageURL })
    } else {
      return NextResponse.json({ error: sslData.failedreason || 'SSLCommerz session initialization failed' }, { status: 500 })
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
