'use client'

import { useState, useRef } from 'react'
import { Mic, Square, Trash2, Send, Play, Pause } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AudioRecorderProps {
    onUpload: (url: string, transcribedText: string) => void
    userId: string
}

export default function AudioRecorder({ onUpload, userId }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false)
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
    const [audioUrl, setAudioUrl] = useState<string | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)

    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const chunksRef = useRef<Blob[]>([])
    const audioPlayerRef = useRef<HTMLAudioElement | null>(null)

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const recorder = new MediaRecorder(stream)

            mediaRecorderRef.current = recorder
            chunksRef.current = []

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data)
                }
            }

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
                const url = URL.createObjectURL(blob)
                setAudioBlob(blob)
                setAudioUrl(url)
            }

            recorder.start()
            setIsRecording(true)
        } catch (err) {
            console.error('Error accessing microphone:', err)
            alert('Microphone access denied')
        }
    }

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop()
            setIsRecording(false)
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
        }
    }

    const handleUpload = async () => {
        if (!audioBlob) return
        setIsUploading(true)

        try {
            // Transcribe the audio
            let transcribedText = '[Audio Message]'
            try {
                console.log('Transcribing audio with OpenAI...')
                const transcribeFormData = new FormData()
                transcribeFormData.append('file', audioBlob, `audio_${Date.now()}.webm`)

                const transcribeResponse = await fetch('/api/transcribe', {
                    method: 'POST',
                    body: transcribeFormData,
                })

                if (transcribeResponse.ok) {
                    const transcribeData = await transcribeResponse.json()
                    console.log('Transcription response:', transcribeData)
                    if (transcribeData.status === 'success' && transcribeData.text) {
                        transcribedText = transcribeData.text.trim()
                    }
                } else {
                    console.warn('Transcription failed at server, using default text')
                }
            } catch (transcribeErr) {
                console.error('Transcription error:', transcribeErr)
            }

            // Use the blob URL for temporary playback (will be available until page refresh)
            console.log('Calling onUpload with:', { url: audioUrl, text: transcribedText })
            onUpload(audioUrl || '', transcribedText)
            resetRecorder()
        } catch (err: any) {
            console.error('Processing error:', err)
            alert(`Failed to process audio: ${err.message || 'Unknown error'}`)
        } finally {
            setIsUploading(false)
        }
    }

    const resetRecorder = () => {
        setAudioBlob(null)
        setAudioUrl(null)
        setIsRecording(false)
    }

    const togglePlayback = () => {
        if (audioPlayerRef.current) {
            if (isPlaying) {
                audioPlayerRef.current.pause()
            } else {
                audioPlayerRef.current.play()
            }
            setIsPlaying(!isPlaying)
        }
    }

    return (
        <div className="flex flex-col gap-2 p-2 bg-slate-100 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-bottom-2">
            {!audioUrl ? (
                <div className="flex items-center gap-2">
                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={cn(
                            "p-2 rounded-lg transition-all flex items-center gap-2 text-sm font-medium",
                            isRecording
                                ? "bg-red-500 text-white hover:bg-red-600"
                                : "bg-blue-500 text-white hover:bg-blue-600"
                        )}
                    >
                        {isRecording ? (
                            <>
                                <Square className="w-4 h-4 fill-current" />
                                <span>Stop</span>
                            </>
                        ) : (
                            <>
                                <Mic className="w-4 h-4" />
                                <span>Record</span>
                            </>
                        )}
                    </button>
                    {isRecording && (
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                            <span className="text-xs text-slate-600 font-medium">Recording...</span>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center gap-2">
                    <button
                        onClick={togglePlayback}
                        className="p-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                    >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <div className="flex-grow h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-full animate-progress" />
                    </div>
                    <audio
                        ref={audioPlayerRef}
                        src={audioUrl}
                        onEnded={() => setIsPlaying(false)}
                        className="hidden"
                    />
                    <button
                        onClick={resetRecorder}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        title="Delete"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleUpload}
                        disabled={isUploading}
                        className="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1.5"
                    >
                        {isUploading ? (
                            <span>Sending...</span>
                        ) : (
                            <>
                                <Send className="w-3 h-3" />
                                <span>Send</span>
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    )
}
