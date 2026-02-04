import { createClient } from '@/lib/supabase-server'
import ChatInterface from '@/components/chat/ChatInterface'
import SummaryPanel from '@/components/chat/SummaryPanel'
import { notFound, redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/simple-auth'

interface PageProps {
    params: Promise<{
        conversationId: string
    }>
}

export default async function ChatPage({ params }: PageProps) {
    const user = await getSessionUser()
    if (!user) redirect('/')

    const { conversationId } = await params
    const supabase = await createClient()

    // Fetch conversation details to verify participation
    const { data: conversation, error } = await supabase
        .from('conversations')
        .select(`
            *,
            doctor:doctor_id(id, full_name, preferred_language),
            patient:patient_id(id, full_name, preferred_language)
        `)
        .eq('id', conversationId)
        .single()

    if (error || !conversation) return notFound()

    // Check if user is a participant
    if (conversation.doctor_id !== user.id && conversation.patient_id !== user.id) {
        return redirect('/conversations')
    }

    const partner = conversation.doctor_id === user.id ? conversation.patient : conversation.doctor
    const userRole = conversation.doctor_id === user.id ? 'doctor' : 'patient'

    return (
        <div className="fixed inset-0 bg-[#020617] h-screen w-screen overflow-hidden flex flex-col font-sans z-[100]">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/15 blur-[120px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse" />

            <div className="relative z-10 flex flex-col overflow-hidden px-6 pt-24 pb-12 gap-6 max-w-[1640px] mx-auto w-full h-[92vh] my-auto">
                <div className="flex flex-row flex-grow overflow-hidden gap-6 h-full">
                    {/* Chat Section */}
                    <main className="flex-[3] flex flex-col min-w-0 bg-white rounded-[32px] shadow-2xl shadow-blue-950/20 border border-white/5 overflow-hidden h-full">
                        <ChatInterface
                            conversationId={conversationId}
                            userId={user.id}
                            userRole={userRole}
                            partnerName={partner.full_name}
                            targetLanguage={partner.preferred_language || 'en'}
                        />
                    </main>

                    {/* Summary Section */}
                    <aside className="flex-[1.1] hidden lg:flex flex-col bg-white rounded-[32px] shadow-2xl shadow-blue-950/20 border border-white/5 overflow-hidden h-full">
                        <SummaryPanel conversationId={conversationId} />
                    </aside>
                </div>
            </div>
        </div>
    )
}
