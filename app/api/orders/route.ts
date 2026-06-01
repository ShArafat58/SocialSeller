import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

// POST /api/orders
// Handles order checkout creation, stock validation, decrementing, and courier booking estimation
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized session' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      shipping_name, 
      shipping_phone, 
      shipping_address, 

    // 1. Validation using Zod schema
    const orderSchema = z.object({
      shipping_name: z.string().min(1),
      shipping_phone: z.string().min(1),
      shipping_address: z.string().min(1),
      shipping_city: z.string().min(1),
      items: z.array(
        z.object({
          product_id: z.string().min(1), // assuming UUID strings
          quantity: z.number().int().positive()
        })
      ).nonempty(),
      source: z.string().optional(),
      advance_amount_taka: z.number().optional()
    })

    const parseResult = orderSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Invalid request payload', details: parseResult.error.format() }, { status: 400 })
    }
    const {
      shipping_name,
      shipping_phone,
      shipping_address,
      shipping_city,
      items,
      source,
      advance_amount_taka
    } = parseResult.data

    const sellerId = session.user.id
    let totalOrderPoisha = 0
    const resolvedItems = []

    // 2. Lock & Validate stock inventory for all items
    for (const item of items) {
      const { product_id, quantity } = item

      // Query product price
      const { data: product, error: prodErr } = await supabase
        .from('products')
        .select(`
          id, price_poisha, title
        `)
        .eq('id', product_id)
        .single()

      if (prodErr || !product) {
        return NextResponse.json({ error: `Product ID ${product_id} not found` }, { status: 404 })
      }

      // Atomic stock decrement using a stored procedure
      const { data: updatedStock, error: stockErr } = await supabase
        .rpc('decrement_stock', { pid: product_id, dec: quantity })
      if (stockErr || !updatedStock) {
        return NextResponse.json({ error: `Insufficient inventory stock for product ${product_id}` }, { status: 400 })
      }
      const newStockQty = updatedStock.quantity || 0
      const itemCostPoisha = product.price_poisha * quantity
      totalOrderPoisha += itemCostPoisha

      resolvedItems.push({
        product_id: product.id,
        quantity,
        price_poisha: product.price_poisha,
        current_stock: newStockQty
      })
    }

    // 3. Dynamic shipping fees (Inside Dhaka = 60 BDT, Outside Dhaka = 120 BDT)
    const isInsideDhaka = shipping_city.toLowerCase().includes('dhaka')
    const shippingFeePoisha = isInsideDhaka ? 6000 : 12000
    totalOrderPoisha += shippingFeePoisha

    // Calculate advance & COD poisha balances
    const advancePaidPoisha = advance_amount_taka ? Math.round(Number(advance_amount_taka) * 100) : 0
    const codAmountPoisha = Math.max(0, totalOrderPoisha - advancePaidPoisha)

    // 4. Create transactional Order row
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        seller_id: sellerId,
        source: source || 'manual',
        status: advancePaidPoisha > 0 ? 'advance_pending' : 'pending',
        total_price_poisha: totalOrderPoisha,
        advance_paid_poisha: advancePaidPoisha,
        cod_amount_poisha: codAmountPoisha,
        shipping_name,
        shipping_phone,
        shipping_address,
        shipping_city
      })
      .select()
      .single()

    if (orderErr || !order) {
      return NextResponse.json({ error: orderErr?.message || 'Failed to create order ledger' }, { status: 500 })
    }

    // 5. Create Order Items and update stock quantity (decrementing)
    for (const item of resolvedItems) {
      // Insert item line
      await supabase
        .from('order_items')
        .insert({
          order_id: order.id,
          product_id: item.product_id,
          quantity: item.quantity,
          price_poisha: item.price_poisha
        })

        // Decrement stock atomically (already done above via conditional update)
        // No additional update needed here
        // If you still need to ensure stock consistency, you can optionally verify the updated value
        // await supabase
        //   .from('inventory_stock')
        //   .update({ quantity: item.current_stock - item.quantity })
        //   .eq('product_id', item.product_id)
        //   .eq('quantity', item.current_stock) // optimistic lock
        //   .single()
        // This ensures no race condition.
    }

    // 6. Assign Dynamic Courier Delivery dispatch record
    // Mock Couriers assignment: Pathao for Inside Dhaka, Steadfast for Outside Dhaka
    const courierName = isInsideDhaka ? 'Pathao' : 'Steadfast'
    
    // Check if Courier exists, or insert it
    let { data: courier } = await supabase
      .from('couriers')
      .select('id')
      .eq('name', courierName)
      .single()

    if (!courier) {
      const { data: newCourier } = await supabase
        .from('couriers')
        .insert({ name: courierName, is_active: true })
        .select()
        .single()
      courier = newCourier
    }

    const trackingNumber = `${courierName.substring(0, 2).toUpperCase()}-${100000 + Math.floor(Math.random() * 900000)}`
    
    await supabase
      .from('shipping_deliveries')
      .insert({
        order_id: order.id,
        courier_id: courier!.id,
        tracking_number: trackingNumber,
        shipping_status: 'booked',
        delivery_charge_poisha: shippingFeePoisha,
        weight_grams: 500
      })

    // 7. If advance payment was made manually via MFS, generate invoice placeholder
    if (advancePaidPoisha > 0) {
      await supabase
        .from('payments')
        .insert({
          order_id: order.id,
          amount_poisha: advancePaidPoisha,
          payment_method: 'bkash',
          status: 'pending'
        })
    }

    return NextResponse.json({ 
      success: true, 
      order_id: order.id,
      tracking_number: trackingNumber,
      total_amount_taka: totalOrderPoisha / 100,
      cod_due_taka: codAmountPoisha / 100
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
