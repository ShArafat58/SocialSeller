import { createClient } from '@/lib/supabase/server'

/**
 * Checks and records API usage for rate limiting.
 * @param userId - The UUID of the authenticated user.
 * @param route - API route identifier (e.g., '/api/ai/generate-post').
 * @param limit - Maximum allowed requests per minute (default 30).
 * @returns true if the request is allowed, false if the rate limit has been exceeded.
 */
export async function checkRateLimit(userId: string, route: string, limit = 30): Promise<boolean> {
  const supabase = createClient()
  const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString()
  const { data, error } = await supabase
    .from('api_usage')
    .select('id')
    .eq('user_id', userId)
    .eq('route', route)
    .gt('created_at', oneMinuteAgo)
  if (error) {
    // If the lookup fails, be permissive rather than lock users out.
    console.error('Rate limit check failed:', error)
    return true
  }
  if (data && data.length >= limit) return false
  // Record the request for future checks.
  await supabase.from('api_usage').insert({ user_id: userId, route })
  return true
}
