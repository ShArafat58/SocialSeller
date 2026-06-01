import { createClient } from '@/lib/supabase/server'

/**
 * Log an error to the `api_logs` Supabase table.
 * @param userId - ID of the user performing the request.
 * @param route - API route identifier (e.g., '/api/orders')
 * @param error - The error object or message.
 */
export async function logError(userId: string, route: string, error: any) {
  try {
    const supabase = createClient()
    await supabase.from('api_logs').insert({
      user_id: userId,
      route,
      error_message: error?.message ?? String(error),
      stack_trace: error?.stack ?? null,
      timestamp: new Date().toISOString()
    })
  } catch (logErr) {
    // Fallback to console if logging fails
    console.error('Failed to write to api_logs:', logErr)
  }
}
