import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
)

export async function uploadFile(file: Buffer, path: string) {
  const { data, error } = await supabase.storage
    .from("uploads")   // pastikan bucket 'uploads' sudah dibuat
    .upload(path, file, { cacheControl: "3600", upsert: true })

  if (error) throw error
  return data
}
