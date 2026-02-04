import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getSessionUser } from '@/lib/simple-auth'
import { MoveLeft, Lock, Sparkles, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default async function NewConversationPage() {
    const user = await getSessionUser()
    if (!user) redirect('/')

    const supabase = await createClient()

    // Fetch own profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    // Fetch potential partners (if doctor, fetch patients; if patient, fetch doctors)
    const targetRole = profile?.role === 'doctor' ? 'patient' : 'doctor'
    const { data: partners } = await supabase
        .from('profiles')
        .select('id, full_name, preferred_language')
        .eq('role', targetRole)

    return (
        <div className="min-h-screen bg-[#020617] relative overflow-hidden flex flex-col">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse" />

            <div className="relative z-10 max-w-5xl mx-auto px-6 py-16 w-full flex-grow">
                {/* Header */}
                <div className="mb-16">
                    <Link
                        href="/conversations"
                        className="group flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                    >
                        <MoveLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Back to Conversations
                    </Link>
                    <h1 className="text-5xl font-extrabold text-white mt-8 tracking-tight">
                        Start <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">New Consultation</span>
                    </h1>
                    <p className="text-slate-400 mt-4 text-lg max-w-xl leading-relaxed">
                        Securely start an encrypted medical consultation with your {targetRole}.
                    </p>
                </div>

                {/* Partners Grid */}
                {!partners || partners.length === 0 ? (
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-20 text-center backdrop-blur-sm">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Lock className="w-10 h-10 text-slate-500" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No {targetRole}s Available</h3>
                        <p className="text-slate-400">There are currently no registered {targetRole}s to consult with.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {partners.map((partner) => (
                            <div
                                key={partner.id}
                                className="group bg-white rounded-[32px] p-8 shadow-2xl shadow-blue-950/20 hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-2 border border-white/10"
                            >
                                <div className="flex items-start justify-between mb-8">
                                    <div className="flex items-center gap-5">
                                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center font-black text-2xl text-blue-600 shadow-inner group-hover:scale-110 transition-transform duration-500">
                                            {partner.full_name[0]}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-slate-900 leading-tight">
                                                {partner.full_name}
                                            </h3>
                                            <p className="text-[10px] text-blue-500 font-black uppercase tracking-[0.2em] mt-1">
                                                {targetRole}
                                            </p>
                                        </div>
                                    </div>
                                    <form action="/api/conversations/create" method="POST">
                                        <input type="hidden" name="partnerId" value={partner.id} />
                                        <button
                                            type="submit"
                                            className="px-6 py-3.5 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:shadow-lg hover:shadow-blue-500/40 transition-all active:scale-90"
                                        >
                                            Start Chat
                                        </button>
                                    </form>
                                </div>

                                <div className="space-y-4 mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-slate-200" />
                                        <p className="text-slate-500 text-sm font-bold">Last consulted: <span className="text-slate-900">Today</span></p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                                        <p className="text-slate-500 text-sm font-bold">Status: <span className="text-green-600">Online</span></p>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-50 space-y-3">
                                    <div className="flex items-center gap-2.5 text-[11px] font-black uppercase tracking-wider text-slate-400">
                                        <Lock className="w-3.5 h-3.5" />
                                        End-to-end encrypted
                                    </div>
                                    <div className="flex items-center gap-2.5 text-[11px] font-black uppercase tracking-wider text-blue-400">
                                        <Sparkles className="w-3.5 h-3.5 fill-current opacity-40" />
                                        AI-powered summary available
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Global Badges */}
                <div className="mt-20 flex flex-col items-center gap-4 opacity-50">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3 text-white text-sm font-black uppercase tracking-widest">
                            <Lock className="w-5 h-5 text-blue-400" />
                            End-to-end encrypted
                        </div>
                        <div className="flex items-center gap-3 text-white text-sm font-black uppercase tracking-widest">
                            <Sparkles className="w-5 h-5 text-blue-400" />
                            AI-powered summary available
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
