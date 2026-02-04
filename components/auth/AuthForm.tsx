'use client'

import { useState } from 'react'
import { registerAction, loginAction } from '@/lib/simple-auth'

export default function AuthForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [fullName, setFullName] = useState('')
    const [role, setRole] = useState<'doctor' | 'patient'>('patient')
    const [loading, setLoading] = useState(false)
    const [isLogin, setIsLogin] = useState(true)
    const [message, setMessage] = useState('')

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        try {
            if (isLogin) {
                const result = await loginAction({ email, password })
                if (result.error) throw new Error(result.error)
                window.location.href = '/conversations'
            } else {
                const result = await registerAction({ email, password, fullName, role })
                if (result.error) throw new Error(result.error)

                setMessage('Success! You can now login.')
                setIsLogin(true)
                setPassword('')
            }
        } catch (err: any) {
            setMessage(err.message || 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-md w-full mx-auto p-8 bg-white rounded-3xl shadow-xl border border-slate-100">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900">
                    {isLogin ? 'Sign In' : 'Sign Up'}
                </h2>
                <p className="text-slate-500 mt-2 text-sm">
                    {isLogin ? 'Bypassing verification - instant access' : 'No email confirmation required'}
                </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
                {!isLogin && (
                    <>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Full Name</label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Role</label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as any)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="patient">Patient</option>
                                <option value="doctor">Doctor</option>
                            </select>
                        </div>
                    </>
                )}

                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg mt-2"
                >
                    {loading ? 'Processing...' : isLogin ? 'Login Direct' : 'Create Account'}
                </button>
            </form>

            {message && (
                <div className={`mt-4 p-4 rounded-xl text-sm font-bold text-center ${message.includes('Success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                    {message}
                </div>
            )}

            <p className="mt-8 text-center text-sm text-slate-500">
                {isLogin ? "New user? " : "Already have an account? "}
                <button
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-indigo-600 font-bold hover:underline"
                >
                    {isLogin ? 'Register now' : 'Sign in here'}
                </button>
            </p>
        </div>
    )
}
