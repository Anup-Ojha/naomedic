import { redirect } from 'next/navigation'
import { logoutAction } from '@/lib/simple-auth'

export async function POST() {
    await logoutAction()
    return redirect('/')
}
