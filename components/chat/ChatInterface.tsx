'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase-client'
import dayjs from 'dayjs'
import { Send, Globe, Mic, Square, Phone, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import AudioRecorder from './AudioRecorder'

interface Message {
    id: string
    conversation_id: string
    sender_id: string
    sender_role: 'doctor' | 'patient'
    original_text: string
    translated_text?: string
    language?: string
    audio_url?: string
    created_at: string
    status?: 'sending' | 'sent' | 'error'
}

interface ChatInterfaceProps {
    conversationId: string
    userId: string
    userRole: 'doctor' | 'patient'
    partnerName: string
    targetLanguage: string
}

export default function ChatInterface({
    conversationId,
    userId,
    userRole,
    partnerName,
    targetLanguage
}: ChatInterfaceProps) {
    const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [inputText, setInputText] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showRecorder, setShowRecorder] = useState(false)
    const [partnerIsTyping, setPartnerIsTyping] = useState(false)
    const [isConnected, setIsConnected] = useState(false)

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
    const channelRef = useRef<any>(null)

    const FAMOUS_LANGUAGES = [
        { name: 'English', code: 'English' },
        { name: 'Hindi', code: 'Hindi' },
        { name: 'Spanish', code: 'Spanish' },
        { name: 'German', code: 'German' },
        { name: 'Russian', code: 'Russian' }
    ]

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
        // Notify other components (like SummaryPanel) that messages have updated
        const event = new CustomEvent('nao:messages-updated', { detail: { messages } });
        window.dispatchEvent(event);
    }, [messages, partnerIsTyping])

    useEffect(() => {
        if (!selectedLanguage) return;

        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('conversation_id', conversationId)
                .order('created_at', { ascending: true })

            if (!error && data) {
                const processed = data.map((m: any, idx: number) => {
                    let cleanTrans = m.translated_text;
                    if (cleanTrans && cleanTrans.includes(']: ')) {
                        cleanTrans = cleanTrans.split(']: ').slice(1).join(']: ');
                    }
                    return {
                        ...m,
                        status: 'sent',
                        translated_text: idx >= data.length - 3 ? cleanTrans : null
                    }
                })
                setMessages(processed)

                // Backfill translations for the last 3 messages if missing
                processed.forEach((m, idx) => {
                    if (idx >= data.length - 3 && !m.translated_text && m.sender_id !== userId) {
                        requestInstantTranslation(m.id, m.original_text)
                    }
                })
            }
        }

        fetchMessages()

        // Initialize channel once
        const channel = supabase.channel(`chat_${conversationId}`, {
            config: {
                presence: {
                    key: userId,
                },
            },
        })
        channelRef.current = channel

        channel
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                },
                (payload) => {
                    const newMessage = payload.new as Message
                    if (newMessage.conversation_id !== conversationId) return;

                    setMessages((prev) => {
                        if (prev.find(m => m.id === newMessage.id)) return prev
                        return [...prev, { ...newMessage, status: 'sent' }]
                    })
                    // Auto-translate if received
                    if (newMessage.sender_id !== userId) {
                        requestInstantTranslation(newMessage.id, newMessage.original_text)
                    }
                }
            )
            .on('broadcast', { event: 'new_message' }, ({ payload }) => {
                const newMessage = payload.message as Message
                if (newMessage.conversation_id !== conversationId) return;

                setMessages((prev) => {
                    if (prev.find(m => m.id === newMessage.id)) return prev
                    return [...prev, { ...newMessage, status: 'sent' }]
                })
                // Auto-translate if received
                if (newMessage.sender_id !== userId) {
                    requestInstantTranslation(newMessage.id, newMessage.original_text)
                }
            })
            .on('presence', { event: 'sync' }, () => {
                const state = channel.presenceState()
                const otherTyping = Object.values(state)
                    .flat()
                    .some((p: any) => p.user_id !== userId && p.is_typing)
                setPartnerIsTyping(otherTyping)
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    setIsConnected(true)
                }
            })

        return () => {
            supabase.removeChannel(channel)
        }
    }, [conversationId, userId, supabase, selectedLanguage])

    const handleInputChanging = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputText(e.target.value)

        if (channelRef.current) {
            channelRef.current.track({
                user_id: userId,
                is_typing: true
            })
        }

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
        typingTimeoutRef.current = setTimeout(() => {
            if (channelRef.current) {
                channelRef.current.track({
                    user_id: userId,
                    is_typing: false
                })
            }
        }, 2000)
    }

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!inputText.trim() || isLoading) return

        const text = inputText.trim()
        setInputText('')

        if (channelRef.current) {
            channelRef.current.track({
                user_id: userId,
                is_typing: false
            })
        }

        await sendMessageWithTranslation(text)
    }

    const sendMessageWithTranslation = async (text: string, audioUrl?: string) => {
        const tempId = 'temp_' + Date.now()
        const optimisticMsg: Message = {
            id: tempId,
            conversation_id: conversationId,
            sender_id: userId,
            sender_role: userRole,
            original_text: text,
            translated_text: '...',
            created_at: new Date().toISOString(),
            status: 'sending'
        }

        setMessages(prev => [...prev, optimisticMsg])

        try {
            const { data, error } = await supabase.from('messages').insert({
                conversation_id: conversationId,
                sender_id: userId,
                sender_role: userRole,
                original_text: text,
                language: selectedLanguage?.toLowerCase() || 'en',
            }).select().single()

            if (error) throw error
            const savedMsg = { ...data, status: 'sent' } as Message
            setMessages(prev => prev.map(m => m.id === tempId ? savedMsg : m))

            // Broadcast the message immediately for real-time recipients
            if (channelRef.current) {
                channelRef.current.send({
                    type: 'broadcast',
                    event: 'new_message',
                    payload: { message: savedMsg }
                })
            }
        } catch (err) {
            setMessages(prev => prev.map(m => m.id === tempId ? { ...m, status: 'error' } : m))
        }
    }

    const requestInstantTranslation = async (msgId: string, text: string) => {
        try {
            const res = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, targetLang: selectedLanguage }),
            })
            const data = await res.json()
            if (data.translatedText) {
                let cleanTrans = data.translatedText;
                if (cleanTrans.includes(']: ')) {
                    cleanTrans = cleanTrans.split(']: ').slice(1).join(']: ');
                }
                setMessages(prev => prev.map(m =>
                    m.id === msgId ? { ...m, translated_text: cleanTrans } : m
                ))
            }
        } catch (err) {
            console.warn("Instant translation failed")
        }
    }

    const handleAudioUpload = async (audioUrl: string, transcribedText: string) => {
        await sendMessageWithTranslation(transcribedText, audioUrl)
        setShowRecorder(false)
    }

    if (!selectedLanguage) {
        return (
            <div className="flex items-center justify-center  px-2 py-4 ">
                <div className="flex flex-col w-full max-w-[380px]  p-8 bg-white rounded-2xl shadow-2xl border border-slate-200">
                    <div className="text-center mb-2">
                        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white mx-auto mb-4 shadow-lg">
                            <Globe className="w-8 h-8" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Select Connection Language</h2>
                        <p className="text-slate-400 mt-2 text-sm leading-relaxed">
                            To ensure accurate communication, please select your preferred language for this session.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 max-h-[400px]">
                        {FAMOUS_LANGUAGES.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => setSelectedLanguage(lang.code)}
                                className="flex items-center justify-between px-5 py-2 bg-slate-50 border border-slate-100 rounded-xl hover:bg-blue-600 hover:text-white hover:border-blue-500 transition-all group shadow-sm active:scale-95"
                            >
                                <span className="max-h-[400px] font-bold text-slate-700 group-hover:text-white">{lang.name}</span>
                                <div className=" max-h-[400px] w-8 h-2 rounded-full bg-white group-hover:bg-blue-500 flex items-center justify-center shadow-sm">
                                    <Globe className=" w-4 h-4 text-blue-600 group-hover:text-white" />
                                </div>
                            </button>
                        ))}
                    </div>

                    <p className="text-center text-[10px] text-slate-400 mt-8 font-bold uppercase tracking-widest">
                        Mandatory Selection for Security
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full min-h-0">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-100">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg ring-4 ring-blue-50">
                            {partnerName[0]}
                        </div>
                        <div className={cn(
                            "absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm",
                            isConnected ? "bg-green-500" : "bg-slate-300"
                        )} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 leading-tight">{partnerName}</h3>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-0.5">
                            {partnerIsTyping ? (
                                <span className="text-blue-500 animate-pulse">Typing...</span>
                            ) : (
                                userRole === 'doctor' ? 'Patient' : 'Doctor'
                            )}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center bg-slate-50 px-4 py-2 rounded-full border border-slate-100 shadow-sm">
                        <Globe className="w-3 h-3 text-blue-600 mr-2" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Target: {selectedLanguage || 'EN'}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-full border border-slate-100 shadow-sm">
                        <button className="p-1.5 hover:bg-white rounded-full transition-all text-blue-600">
                            <Phone className="w-4 h-4 fill-current opacity-20" />
                        </button>
                        <button className="p-1.5 hover:bg-white rounded-full transition-all text-blue-600">
                            <Minus className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow overflow-y-auto p-6 space-y-8 bg-white">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-20">
                        <Globe className="w-12 h-12 mb-4" />
                        <p className="text-sm font-black uppercase tracking-[0.3em]">Secure Channel</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isOwn = msg.sender_id === userId
                        return (
                            <div key={msg.id} className={cn(
                                "flex flex-col max-w-[70%] group",
                                isOwn ? "ml-auto items-end" : "mr-auto items-start"
                            )}>
                                <div className={cn(
                                    "px-5 py-4 rounded-[24px] shadow-sm transition-all relative overflow-hidden",
                                    isOwn
                                        ? "bg-[#2563eb] text-white rounded-tr-none"
                                        : "bg-white text-slate-800 border border-slate-100 rounded-tl-none shadow-md shadow-slate-200/50",
                                    msg.status === 'sending' && "opacity-70 scale-95"
                                )}>
                                    {msg.audio_url ? (
                                        <div className="space-y-3">
                                            <audio src={msg.audio_url} controls className={cn(
                                                "h-10 w-full rounded-lg brightness-110",
                                                isOwn ? "invert contrast-200" : ""
                                            )} />
                                            <p className="border-t border-white/20 pt-2 text-sm font-medium leading-relaxed">{msg.original_text}</p>
                                        </div>
                                    ) : (
                                        <p className="text-[15px] font-medium leading-relaxed">{msg.original_text}</p>
                                    )}
                                    {!isOwn && msg.translated_text && (
                                        <div className={cn(
                                            "mt-2.5 pt-2.5 border-t text-[14px] font-black leading-relaxed flex items-start gap-2.5 animate-in fade-in slide-in-from-top-2 duration-700",
                                            "border-slate-100 text-[#2563eb]"
                                        )}>
                                            <Globe className="w-4 h-4 mt-0.5 flex-shrink-0 opacity-90" />
                                            <span>
                                                {msg.translated_text}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-1.5 px-2">
                                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                                        {dayjs(msg.created_at).format('h:mm A')}
                                    </span>
                                    {isOwn && (
                                        <span className="text-[9px] font-extrabold uppercase text-[#3b82f6] tracking-wider">
                                            {msg.status === 'sent' ? 'DELIVERED' : msg.status?.toUpperCase()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="px-6 py-4 bg-white border-t border-slate-50">
                <div className="flex items-center gap-3 bg-slate-50/80 p-1.5 rounded-[40px] border border-slate-100 shadow-inner group focus-within:bg-white focus-within:shadow-xl focus-within:border-blue-200 transition-all duration-300">
                    <button
                        type="button"
                        onClick={() => setShowRecorder(!showRecorder)}
                        className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center transition-all bg-white border border-slate-100 shadow-sm hover:shadow-md active:scale-95 flex-shrink-0",
                            showRecorder ? "text-red-500 ring-4 ring-red-50" : "text-slate-400 hover:text-blue-500"
                        )}
                    >
                        {showRecorder ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                    </button>

                    <form onSubmit={handleSendMessage} className="flex-grow flex items-center gap-2">
                        <input
                            type="text"
                            value={inputText}
                            onChange={handleInputChanging}
                            placeholder="Type a message..."
                            className="flex-grow bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus:border-none shadow-none text-[15px] font-medium text-slate-700 placeholder:text-slate-400 px-2 h-12 py-0"
                            style={{ boxShadow: 'none' }} // Triple-check to kill the black border
                        />
                        <button
                            type="submit"
                            disabled={!inputText.trim()}
                            className="w-12 h-12 bg-blue-600 hover:bg-blue-700 rounded-full text-white flex items-center justify-center shadow-lg shadow-blue-200 transition-all active:scale-90 disabled:opacity-30 disabled:grayscale flex-shrink-0"
                        >
                            <Send className="w-5 h-5 ml-0.5" />
                        </button>
                    </form>
                </div>
                {showRecorder && (
                    <div className="mt-4 animate-in slide-in-from-bottom-4 duration-300">
                        <AudioRecorder userId={userId} onUpload={handleAudioUpload} />
                    </div>
                )}
            </div>
        </div>
    )
}
