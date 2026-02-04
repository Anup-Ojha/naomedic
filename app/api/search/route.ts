import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q')
        const supabase = await createClient()

        if (!query) {
            return NextResponse.json({ results: [] })
        }

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

        // Full-text search on messages
        // Note: This assumes a search index or simple ILIKE for demonstration
        const { data, error } = await supabase
            .from('messages')
            .select(`
        *,
        conversation:conversation_id(*)
      `)
            .ilike('original_text', `%${query}%`)
            .order('created_at', { ascending: false })

        if (error) throw error

        // Filter results where the user is a participant (RLS usually handles this, but good to be explicit if needed)
        interface MessageWithConversation {
            doctor_id?: string;
            patient_id?: string;
            conversation: {
                doctor_id: string;
                patient_id: string;
            };
        }

        const filtered = (data as unknown as MessageWithConversation[]).filter((msg) =>
            msg.conversation.doctor_id === user.id || msg.conversation.patient_id === user.id
        )

        return NextResponse.json({ results: filtered })
    } catch (err) {
        console.error('Search API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
