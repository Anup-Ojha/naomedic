import AuthForm from '@/components/auth/AuthForm'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/simple-auth'

export default async function Home() {
  const user = await getSessionUser()

  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center p-4">
        <AuthForm />
      </div>
    )
  }

  // If user is logged in, show the dashboard or redirect to chat list
  return redirect('/conversations')
}
