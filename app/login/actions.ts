'use server'

import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database.types'

export async function createDemoUser() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    
    if (!supabaseUrl || !serviceRoleKey) {
      return { success: false, error: 'Missing Supabase admin credentials' }
    }

    const supabaseAdmin = createClient<Database>(
      supabaseUrl,
      serviceRoleKey
    )
    
    const email = 'demo@seller.com'
    const password = 'DemoPass123'
    
    // Attempt to create the user with auto-confirm
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Demo Seller' }
    })
    
    if (error && !error.message.includes('already registered') && !error.message.includes('already exists')) {
      console.error('Admin create user error:', error)
      return { success: false, error: error.message }
    }
    
    return { success: true }
  } catch (err: any) {
    console.error('Demo user creation failed:', err)
    return { success: false, error: err.message }
  }
}
