import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/simple-auth'

export async function POST(request: Request) {
    try {
        const user = await getSessionUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const supabase = await createClient()
        const formData = await request.formData()
        const file = formData.get('file') as File

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        // Upload to Supabase Storage
        // NOTE: User must create a bucket named 'audio-files' in Supabase first
        const filePath = `${user.id}/${Date.now()}_${file.name}`
        const { error: uploadError } = await supabase.storage
            .from('audio-files')
            .upload(filePath, file)

        if (uploadError) {
            console.error('Upload error:', uploadError)
            return NextResponse.json({ error: uploadError.message }, { status: 500 })
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('audio-files')
            .getPublicUrl(filePath)

        return NextResponse.json({ url: publicUrl })
    } catch (err) {
        console.error('Server error during audio upload:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
