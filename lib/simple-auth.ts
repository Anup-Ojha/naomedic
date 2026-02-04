'use server'

import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

// Use public client to interact with the database directly (since RLS is disabled)
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function registerAction(formData: any) {
    const { email, password, fullName, role } = formData

    try {
        // 1. Check if user already exists
        const { data: existing } = await supabaseAdmin
            .from('profiles')
            .select('id')
            .eq('email', email)
            .single()

        if (existing) return { error: 'User already exists' }

        // 2. Insert into profiles with the password column (Direct!)
        const { data, error } = await supabaseAdmin
            .from('profiles')
            .insert([
                { email, password, full_name: fullName, role }
            ])
            .select()
            .single()

        if (error) return { error: error.message }

        return { success: true }
    } catch (err) {
        return { error: 'Registration failed' }
    }
}

export async function loginAction(formData: any) {
    const { email, password } = formData

    try {
        // 1. Check profiles table for matching email and password
        const { data: profile, error } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('email', email)
            .eq('password', password) // Direct matching!
            .single()

        if (error || !profile) {
            return { error: 'Invalid email or password' }
        }

        // 2. Create a session cookie manually (or use Supabase Auth to bridge)
        // Since we are keeping it super simple, we'll store the profile info in a cookie
        const cookieStore = await cookies()
        cookieStore.set('session_user', JSON.stringify(profile), {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        })

        return { success: true }
    } catch (err) {
        return { error: 'Login failed' }
    }
}

export async function logoutAction() {
    const cookieStore = await cookies()
    cookieStore.delete('session_user')
    return { success: true }
}

export async function getSessionUser() {
    const cookieStore = await cookies()
    const session = cookieStore.get('session_user')
    if (!session) return null
    return JSON.parse(session.value)
}
