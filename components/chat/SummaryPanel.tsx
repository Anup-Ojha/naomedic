'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Activity, Bluetooth as Tooth, ClipboardList, RefreshCw, SquarePen, Stethoscope, Pill, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SummaryData {
    summary: string
    highlights: {
        symptoms: string[]
        diagnosis: string[]
        medications: string[]
        follow_ups: string[]
    }
}

export default function SummaryPanel({ conversationId }: { conversationId: string }) {
    const [loading, setLoading] = useState(false)
    const [summary, setSummary] = useState<SummaryData | null>(null)
    const [currentMessages, setCurrentMessages] = useState<any[]>([])

    useEffect(() => {
        const handleUpdate = (e: any) => {
            setCurrentMessages(e.detail.messages);
        };
        window.addEventListener('nao:messages-updated', handleUpdate);
        return () => window.removeEventListener('nao:messages-updated', handleUpdate);
    }, [])

    const generateSummary = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/summary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversationId,
                    messages: currentMessages
                }),
            })
            const data = await res.json()
            setSummary(data)
        } catch (err) {
            console.error('Failed to generate summary:', err)
            alert('Failed to generate AI summary')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-white h-full flex flex-col min-h-0">
            {/* Header */}
            <div className="p-6 border-b border-slate-50 flex items-center justify-between flex-shrink-0">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 text-lg">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    AI Medical Summary
                </h3>
                <button className="p-2.5 hover:bg-slate-50 rounded-xl transition-all text-blue-500 group">
                    <SquarePen className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
                {!summary && !loading && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8">
                        <div className="relative mb-8">
                            <div className="absolute inset-0 bg-blue-100 rounded-full blur-3xl opacity-30 animate-pulse" />
                            <Sparkles className="w-20 h-20 text-blue-100 relative z-10" />
                        </div>
                        <p className="text-slate-400 mb-8 max-w-[200px] text-sm font-medium leading-relaxed">Generate an AI-powered summary of this consultation.</p>
                        <button
                            onClick={generateSummary}
                            className="w-full py-4 bg-[#2563eb] text-white rounded-2xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 hover:shadow-2xl hover:-translate-y-0.5 transition-all active:scale-95"
                        >
                            Generate Now
                        </button>
                    </div>
                )}

                {loading && (
                    <div className="space-y-6 animate-pulse p-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-slate-100 rounded-lg" />
                                    <div className="h-3 bg-slate-100 rounded w-24" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-2 bg-slate-50 rounded w-full" />
                                    <div className="h-2 bg-slate-50 rounded w-5/6" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {summary && (
                    <div className="space-y-4 animate-in fade-in duration-700">
                        <SummarySection
                            title="Symptoms"
                            items={summary.highlights.symptoms}
                            icon={<Activity className="w-5 h-5" />}
                            color="bg-red-50/50"
                            borderColor="border-red-100/50"
                            iconColor="text-red-500"
                            titleColor="text-red-600"
                        />
                        <SummarySection
                            title="Diagnosis"
                            items={summary.highlights.diagnosis}
                            icon={<Stethoscope className="w-5 h-5" />}
                            color="bg-purple-50/50"
                            borderColor="border-purple-100/50"
                            iconColor="text-purple-500"
                            titleColor="text-purple-600"
                        />
                        <SummarySection
                            title="Medications"
                            items={summary.highlights.medications}
                            icon={<Pill className="w-5 h-5" />}
                            color="bg-blue-50/50"
                            borderColor="border-blue-100/50"
                            iconColor="text-blue-500"
                            titleColor="text-blue-600"
                        />
                        <SummarySection
                            title="Follow-up"
                            items={summary.highlights.follow_ups}
                            icon={<RotateCcw className="w-5 h-5" />}
                            color="bg-green-50/50"
                            borderColor="border-green-100/50"
                            iconColor="text-green-500"
                            titleColor="text-green-600"
                        />
                    </div>
                )}
            </div>

            {/* Footer Handle */}
            <div className="p-4 flex justify-center border-t border-slate-50">
                <div className="w-12 h-1.5 bg-slate-100 rounded-full" />
            </div>
        </div>
    )
}

function SummarySection({ title, items, icon, color, borderColor, iconColor, titleColor }: { title: string, items: string[], icon: React.ReactNode, color: string, borderColor: string, iconColor: string, titleColor: string }) {
    if (items.length === 0) return null;
    return (
        <div className={cn("p-5 rounded-[24px] border transition-all hover:shadow-md", color, borderColor)}>
            <div className="flex items-center gap-3 mb-4">
                <div className={cn("p-2 rounded-xl bg-white shadow-sm ring-1 ring-black/5", iconColor)}>
                    {icon}
                </div>
                <h4 className={cn("text-xs font-black uppercase tracking-[0.2em]", titleColor)}>{title}</h4>
            </div>
            <ul className="space-y-3">
                {items.map((item, idx) => (
                    <li key={idx} className="text-[14px] text-slate-700 flex items-start gap-3">
                        <span className="mt-1.5 w-1.5 h-1.5 bg-slate-300 rounded-full flex-shrink-0" />
                        <span className="font-semibold leading-relaxed">{item}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
