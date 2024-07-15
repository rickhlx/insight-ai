'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'

export const runtime = 'edge'

export async function signInWithEmail(formData: FormData) {
  const supabase = createClient()

  const { error } = await supabase.auth.signInWithOtp({
    email: formData.get('email') as string,
    options: {
      shouldCreateUser: false,
    },
  })

  if (error) {
    redirect('/')
  }

  revalidatePath('/', 'layout')
  redirect('/')
}
