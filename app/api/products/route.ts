import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Simple robust XSS sanitization helper
function sanitizeString(str: string): string {
  if (!str) return ''
  return str.replace(/<[^>]*>/g, '').trim() // Strip HTML tags to prevent injections
}

// Validation schemas matching products input variables
interface ProductInput {
  title: string
  description?: string
  sku: string
  price: number
  reseller_price: number
  cost_price: number
  quantity: number
}

function validateProductInput(body: any): { data?: ProductInput; error?: { en: string; bn: string } } {
  const { title, description, sku, price, reseller_price, cost_price, quantity } = body

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return { error: { en: 'Product title is required.', bn: 'পণ্যের নাম দেওয়া আবশ্যক।' } }
  }
  if (!sku || typeof sku !== 'string' || sku.trim() === '') {
    return { error: { en: 'SKU code is required.', bn: 'এসকেইউ কোড দেওয়া আবশ্যক।' } }
  }
  
  const p = Number(price)
  const rp = Number(reseller_price)
  const cp = Number(cost_price)
  const qty = Number(quantity)

  if (isNaN(p) || p <= 0) {
    return { error: { en: 'Retail price must be a positive number.', bn: 'খুচরা মূল্য অবশ্যই ০ থেকে বড় হতে হবে।' } }
  }
  if (isNaN(rp) || rp <= 0) {
    return { error: { en: 'Reseller price must be a positive number.', bn: 'রিসেলার মূল্য অবশ্যই ০ থেকে বড় হতে হবে।' } }
  }
  if (isNaN(cp) || cp <= 0) {
    return { error: { en: 'Cost price must be a positive number.', bn: 'ক্রয় মূল্য অবশ্যই ০ থেকে বড় হতে হবে।' } }
  }
  if (isNaN(qty) || qty < 0) {
    return { error: { en: 'Quantity must be greater than or equal to 0.', bn: 'স্টক পরিমাণ অবশ্যই ০ বা তার বেশি হতে হবে।' } }
  }

  return {
    data: {
      title: sanitizeString(title),
      description: sanitizeString(description || ''),
      sku: sanitizeString(sku).toUpperCase(),
      price: p,
      reseller_price: rp,
      cost_price: cp,
      quantity: Math.floor(qty)
    }
  }
}

// GET /api/products
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ 
        error: 'Unauthorized', 
        message: { en: 'Please sign in to access catalog.', bn: 'অনুগ্রহ করে ক্যাটালগ দেখতে লগইন করুন।' } 
      }, { status: 401 })
    }

    const sellerId = session.user.id

    const { data: products, error } = await supabase
      .from('products')
      .select(`
        *,
        inventory_stock ( quantity, low_stock_threshold )
      `)
      .eq('seller_id', sellerId)
      .eq('status', 'active')

    if (error) {
      console.error(`[DB_ERROR][${new Date().toISOString()}] Failed to fetch products for seller ${sellerId}:`, error.message)
      return NextResponse.json({ 
        error: 'DB_ERROR', 
        message: { en: 'Database connection failed. Please try again.', bn: 'ডাটাবেজ কানেকশন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' } 
      }, { status: 500 })
    }

    return NextResponse.json({ products })
  } catch (err: any) {
    console.error(`[SYSTEM_ERROR][${new Date().toISOString()}] Unexpected error in GET /api/products:`, err)
    return NextResponse.json({ 
      error: 'SYSTEM_ERROR', 
      message: { en: 'An unexpected system error occurred.', bn: 'একটি অপ্রত্যাশিত সিস্টেম ত্রুটি ঘটেছে।' } 
    }, { status: 500 })
  }
}

// POST /api/products
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ 
        error: 'Unauthorized', 
        message: { en: 'Sign in to create products.', bn: 'অনুগ্রহ করে পণ্য তৈরি করতে লগইন করুন।' } 
      }, { status: 401 })
    }

    const body = await request.json()
    const validation = validateProductInput(body)

    if (validation.error) {
      return NextResponse.json({ error: 'VALIDATION_FAILED', message: validation.error }, { status: 400 })
    }

    const { title, description, sku, price, reseller_price, cost_price, quantity } = validation.data!
    const sellerId = session.user.id

    // Convert to poisha
    const pricePoisha = Math.round(price * 100)
    const resellerPricePoisha = Math.round(reseller_price * 100)
    const costPricePoisha = Math.round(cost_price * 100)

    // Double check SKU uniqueness for the same seller explicitly before write
    const { data: existingSku } = await supabase
      .from('products')
      .select('id')
      .eq('seller_id', sellerId)
      .eq('sku', sku)
      .eq('status', 'active')
      .single()

    if (existingSku) {
      return NextResponse.json({
        error: 'DUPLICATE_SKU',
        message: { en: 'A product with this SKU already exists in your catalog.', bn: 'এই এসকেইউ-এর একটি পণ্য আপনার তালিকায় ইতিমধ্যে রয়েছে।' }
      }, { status: 400 })
    }

    // Insert product
    const { data: product, error: productErr } = await supabase
      .from('products')
      .insert({
        seller_id: sellerId,
        title,
        description,
        sku,
        price_poisha: pricePoisha,
        reseller_price_poisha: resellerPricePoisha,
        cost_price_poisha: costPricePoisha,
        status: 'active'
      })
      .select()
      .single()

    if (productErr || !product) {
      console.error(`[DB_ERROR][${new Date().toISOString()}] Failed to create product sku ${sku}:`, productErr?.message)
      return NextResponse.json({ 
        error: 'DB_ERROR', 
        message: { en: 'Failed to save product catalog record.', bn: 'পণ্য ক্যাটালগে সেভ করতে ব্যর্থ হয়েছে।' } 
      }, { status: 500 })
    }

    // Initialize inventory stock
    const { error: stockErr } = await supabase
      .from('inventory_stock')
      .insert({
        product_id: product.id,
        quantity,
        low_stock_threshold: 5
      })

    if (stockErr) {
      console.error(`[DB_ERROR][${new Date().toISOString()}] Failed to initialize stock for product ${product.id}:`, stockErr.message)
      // Rollback product insert to ensure db consistency (manual clean up if transactions not active)
      await supabase.from('products').delete().eq('id', product.id)
      return NextResponse.json({ 
        error: 'DB_ERROR', 
        message: { en: 'Failed to initialize inventory level.', bn: 'স্টক পরিমাণ নির্ধারণ করতে ব্যর্থ হয়েছে।' } 
      }, { status: 500 })
    }

    // Add visual mock image
    const mockImageUrls = [
      'https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?w=500&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&auto=format&fit=crop'
    ]
    const chosenMockImage = mockImageUrls[Math.floor(Math.random() * mockImageUrls.length)]

    await supabase
      .from('product_images')
      .insert({
        product_id: product.id,
        image_url: chosenMockImage,
        is_primary: true
      })

    return NextResponse.json({ success: true, product })
  } catch (err: any) {
    console.error(`[SYSTEM_ERROR][${new Date().toISOString()}] Unexpected error in POST /api/products:`, err)
    return NextResponse.json({ 
      error: 'SYSTEM_ERROR', 
      message: { en: 'An unexpected system error occurred.', bn: 'একটি অপ্রত্যাশিত সিস্টেম ত্রুটি ঘটেছে।' } 
    }, { status: 500 })
  }
}
