import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/simple-auth'

export async function POST(request: Request) {
    const user = await getSessionUser()
    if (!user) return redirect('/')

    const formData = await request.formData()
    const partnerId = formData.get('partnerId') as string
    const supabase = await createClient()

    // Get user role
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const doctorId = profile?.role === 'doctor' ? user.id : partnerId
    const patientId = profile?.role === 'doctor' ? partnerId : user.id

    // Check if conversation already exists
    const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('doctor_id', doctorId)
        .eq('patient_id', patientId)
        .single()

    if (existing) {
        return redirect(`/chat/${existing.id}`)
    }

    // Create new conversation
    const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({
            doctor_id: doctorId,
            patient_id: patientId,
        })
        .select()
        .single()

    if (error) {
        console.error('Error creating conversation:', error)
        return redirect('/conversations?error=create_failed')
    }

    return redirect(`/chat/${newConv.id}`)
}
