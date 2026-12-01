// server/utils/supabase.ts
// Supabase is optional: without keys the site still runs and only the contact endpoint is disabled.
// Replaced by Payload forms in M7 (see PLAN.md).
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '~/types/database.types'

// The event type Nitro itself uses (avoids importing a second h3 version's types).
type H3Event = NonNullable<Parameters<typeof useRuntimeConfig>[0]>

let client: SupabaseClient<Database> | null = null

export function getSupabaseAdmin(event: H3Event): SupabaseClient<Database> | null {
  if (client) return client
  const { supabaseUrl, supabaseServiceKey } = useRuntimeConfig(event)
  if (!supabaseUrl || !supabaseServiceKey) return null
  client = createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}
