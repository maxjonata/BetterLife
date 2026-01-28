// deno-lint-ignore no-unversioned-import
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { HumeClient } from "npm:hume@^0.15.11";
import type { Json } from '../_shared/database.types.ts'
import { getSupabaseClient, getSupabaseIdentifiedUserId } from "../_shared/supabase_helpers.ts";

Deno.serve(async (req) => {
    try {
        const hume_apikey = Deno.env.get("HUME_API_KEY")!
        const { audioId } = await req.json()
        const supabase = getSupabaseClient(req.headers.get('Authorization')!)
        const userId = getSupabaseIdentifiedUserId(supabase)
        const fileName = (await supabase.from('audio').select().eq('id', audioId)).data?.at(0)?.file_name
        const fileUrl = supabase.storage.from('audios').getPublicUrl(userId+'/'+fileName).data.publicUrl

        const hume = new HumeClient({
            apiKey: hume_apikey
        })

        const job = await hume.expressionMeasurement.batch.startInferenceJob({
            models: {
                prosody: {}
            },
            urls: [fileUrl]
        })

        await job.awaitCompletion()

        const predictions = (await hume
            .expressionMeasurement
            .batch.getJobPredictions(job.jobId))[0]
                .results
                ?.predictions[0]
                .models
                .prosody as unknown as Json

        await supabase.from('audio')
            .update({predictions, humeai_id: job.jobId})
            .eq('id', audioId)

        return new Response(JSON.stringify({
            message: "Analise feita e armazenada no banco de dados"
        }), {
            headers: { 'Content-Type': "application/json" },
            status: 200
        })

    } catch(err) {
        return new Response(JSON.stringify({
            message: "Nao foi possivel fazer a analise do arquivo",
            err
        }), {
            headers: { 'Content-Type':  "application/json" },
            status: 500
        })
    }
    
})
