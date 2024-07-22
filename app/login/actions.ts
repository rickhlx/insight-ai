'use server'

import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'

export async function signInWithEmail(prevState: any, formData: FormData) {
  const supabase = createClient()

  const { error } = await supabase.auth.signInWithOtp({
    email: formData.get('email') as string,
    options: {
      shouldCreateUser: false,
    },
  })

  if (error) {
    throw 'There was an error sending the email link'
  }

  return { isSubmitted: true }
}
