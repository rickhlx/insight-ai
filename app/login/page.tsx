'use client'

import { useFormState } from 'react-dom'
import { signInWithEmail } from './actions'

const initialState = {
  isSubmitted: false,
}

export default function Login() {
  const [state, formAction] = useFormState(signInWithEmail, initialState)

  return (
    <>
      <div className='flex h-screen min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8'>
        {state?.isSubmitted ? (
          <>
            <h1 className='mx-auto mb-2 text-center text-5xl font-bold text-rose-400'>
              Insight AI
            </h1>
            <h2 className='mx-auto text-center text-2xl font-extralight text-slate-700'>
              Check your email for the login link!
            </h2>
            <hr className='mx-auto mt-24 w-1/2' />
            <div className='mx-auto mt-5'>Made with ❤️ by Ricardo</div>
          </>
        ) : (
          <>
            <h2 className='mx-auto text-center text-2xl text-slate-600'>
              Login to
            </h2>
            <h1 className='mx-auto mb-10 text-center text-5xl font-bold text-rose-400'>
              Insight AI
            </h1>

            <div className='sm:mx-auto sm:w-full sm:max-w-sm'>
              <form action={formAction} method='POST' className='space-y-6'>
                <div>
                  <div className='mt-2'>
                    <input
                      id='email'
                      name='email'
                      type='email'
                      required
                      autoComplete='email'
                      placeholder='Email address'
                      className='block w-full rounded-md py-1.5 pl-3 text-gray-900 shadow-sm outline-none ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6'
                    />
                  </div>
                </div>

                <div>
                  <button
                    type='submit'
                    className='mb-2 flex w-full justify-center rounded-md bg-red-400 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600'
                  >
                    Send Login Link
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </>
  )
}
