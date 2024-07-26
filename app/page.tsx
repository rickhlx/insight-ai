'use client'

import { useEffect } from 'react'
import { MessagePanel } from '@/components/message-panel'

const updateVH = () => {
  const vh = window.innerHeight * 0.01
  document.documentElement.style.setProperty('--vh', `${vh}px`)
}

export default function ChatPage() {
  useEffect(() => {
    updateVH()
    window.addEventListener('resize', updateVH)

    return () => {
      window.removeEventListener('resize', updateVH)
    }
  }, [])
  return (
    <div className={`flex h-dvh flex-col`}>
      <header className='sticky top-0 flex w-full gap-4 bg-slate-700 px-4 py-4 sm:px-6 lg:px-8'>
        <img
          className='h-16 w-16 rounded-full border-2'
          alt='King Solomon'
          src='/solomon.png'
        />
        <div className='my-auto flex flex-col'>
          <h1 className='text-xl font-medium uppercase text-slate-100'>
            King Solomon
          </h1>
          <h2 className='text-sm text-slate-300'>@thewiseking</h2>
        </div>
      </header>
      <MessagePanel />
    </div>
  )
}
