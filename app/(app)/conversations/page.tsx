import { createClient } from '@/lib/supabase-server'
import Link from 'next/link'
import { getSessionUser } from '@/lib/simple-auth'
import { redirect } from 'next/navigation'
import { Plus, LogOut, MessageSquare, Sparkles, Lock, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export default async function ConversationsPage() {
    const user = await getSessionUser()
    if (!user) redirect('/')

    const supabase = await createClient()

    // Get fresh profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    // Get conversations
    const { data: conversations } = await supabase
        .from('conversations')
        .select(`
            *,
            doctor:doctor_id(full_name),
            patient:patient_id(full_name)
        `)
        .or(`doctor_id.eq.${user.id},patient_id.eq.${user.id}`)
        .order('updated_at', { ascending: false })

    return (
        <div className="min-h-screen bg-[#020617] relative overflow-hidden flex flex-col font-sans">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse" />

            <div className="relative z-10 max-w-5xl mx-auto px-6 py-16 w-full flex-grow">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
                    <div>
                        <h1 className="text-5xl font-extrabold text-white tracking-tight mb-3">
                            Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">Conversations</span>
                        </h1>
                        <p className="text-slate-400 text-lg font-medium">
                            Welcome back, <span className="text-white font-bold">{profile?.full_name || user.full_name || 'User'}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link
                            href="/conversations/new"
                            className="inline-flex items-center gap-2.5 px-7 py-4 bg-gradient-to-br from-blue-600 to-indigo-700 text-white text-sm font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-1 transition-all active:scale-95 group"
                        >
                            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                            New Consultation
                        </Link>

                        <form action="/auth/signout" method="post">
                            <button className="flex items-center gap-2.5 px-6 py-4 rounded-2xl border border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all font-bold text-sm">
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </form>
                    </div>
                </div>

                {/* Content Section */}
                {!conversations || conversations.length === 0 ? (
                    <div className="bg-white/5 border border-white/10 rounded-[32px] p-24 text-center backdrop-blur-sm">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8">
                            <MessageSquare className="w-10 h-10 text-slate-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-4">No Active Consultations</h3>
                        <p className="text-slate-400 mb-10 max-w-sm mx-auto leading-relaxed">You don't have any ongoing medical conversations at the moment.</p>
                        <Link
                            href="/conversations/new"
                            className="inline-flex items-center gap-2 text-blue-400 font-black uppercase tracking-widest text-xs hover:text-blue-300 transition-colors"
                        >
                            Start your first session <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-2 max-w-4xl mx-auto">
                        {conversations.map((conv) => {
                            const partnerName = profile?.role === 'doctor' ? conv.patient?.full_name : conv.doctor?.full_name;
                            const partnerRole = profile?.role === 'doctor' ? 'Patient' : 'Doctor';

                            return (
                                <Link
                                    key={conv.id}
                                    href={`/chat/${conv.id}`}
                                    className="group relative bg-white rounded-[40px] p-10 shadow-2xl shadow-blue-950/20 border border-white/10 hover:shadow-blue-500/20 transition-all duration-500 hover:-translate-y-2 flex flex-col"
                                >
                                    <div className="flex items-center gap-6 mb-8">
                                        <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 font-black text-3xl uppercase shadow-inner group-hover:scale-110 transition-transform duration-500">
                                            {partnerName?.[0] || '?'}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-900 leading-tight mb-1">
                                                {partnerName}
                                            </h3>
                                            <p className="text-xs text-blue-500 font-bold uppercase tracking-[0.2em]">
                                                {partnerRole}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-auto space-y-4 pt-8 border-t border-slate-50">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                                                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Active session</span>
                                            </div>
                                            <span className="text-[11px] font-bold text-slate-400">
                                                {new Date(conv.updated_at).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-5">
                                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-400/70">
                                                <Lock className="w-3 h-3" />
                                                Secure
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-blue-400/70">
                                                <Sparkles className="w-3 h-3 fill-current opacity-40" />
                                                AI Ready
                                            </div>
                                        </div>
                                    </div>

                                    {/* Fancy Hover Arrow */}
                                    <div className="absolute top-10 right-10 w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 opacity-0 group-hover:opacity-100">
                                        <ArrowRight className="w-6 h-6" />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Footer Security Badges */}
                <div className="mt-24 flex flex-col items-center gap-6 opacity-30 grayscale hover:grayscale-0 hover:opacity-50 transition-all duration-500">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3 text-white text-xs font-black uppercase tracking-widest">
                            <Lock className="w-5 h-5 text-blue-400" />
                            HIPAA Compliant
                        </div>
                        <div className="flex items-center gap-3 text-white text-xs font-black uppercase tracking-widest">
                            <Sparkles className="w-5 h-5 text-blue-400" />
                            AI Translation Active
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
