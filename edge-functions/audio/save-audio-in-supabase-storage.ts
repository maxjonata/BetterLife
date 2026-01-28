// deno-lint-ignore no-unversioned-import
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getSupabaseClient, getSupabaseIdentifiedUserId } from "../_shared/supabase_helpers.ts";

Deno.serve(async req => {
    if(req.headers.get('Content-Type') !== 'audio/mpeg')
        return new Response(JSON.stringify({
            message: 'Apenas audio/mpeg aceito',
            content_type_received: req.headers.get('Content-Type')
        }), {
            headers: { 'Content-Type': 'application/json' },
            status: 415
        })

    const supabase = getSupabaseClient(req.headers.get('Authorization')!)
    const userId = getSupabaseIdentifiedUserId(supabase)

    const audioBlob = await req.blob()
    const fileName = (new Date()).toISOString()

    supabase.storage.from('audios').upload(userId+'/'+fileName, audioBlob)

    return new Response(JSON.stringify({
        fileName,
    }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
    })
})