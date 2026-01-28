import { AuthError, createClient, SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import type { Database } from '../_shared/database.types.ts'

export function getSupabaseClient( auth?: string ) {
    if(auth)
    return createClient<Database>(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: auth } } }
    )
    else
    return createClient<Database>(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )
}

export async function getSupabaseIdentifiedUserId(supabaseClient:SupabaseClient): Promise<string> {
    const { data: { user }, error } = await supabaseClient.auth.getUser()

    if (error || !user) {
        if(!error)
            throw new AuthError("Usuario nao autorizado")
        else
            throw error
    }

    return user.id
}