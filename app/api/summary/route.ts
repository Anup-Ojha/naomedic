import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'
import { generateMedicalSummary } from '@/lib/ai-summary'

export async function POST(request: Request) {
    try {
        const { conversationId, messages } = await request.json()

        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json({ error: 'Messages are required' }, { status: 400 })
        }

        // Generate summary
        const result = await generateMedicalSummary(messages)

        // DB save is skipped because the user mentioned taking from chat section, 
        // and 'summaries' table is currently missing/errored in their setup.

        return NextResponse.json(result)

        return NextResponse.json(result)
    } catch (err) {
        console.error('Summary API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
