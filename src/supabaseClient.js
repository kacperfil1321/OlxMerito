import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zmnbrrzhenjdvaeolcdj.supabase.co'
const supabaseAnonKey = 'sb_publishable_Pr1Q9MTVWwYEoHoBR39N8A_318PwY3E'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
