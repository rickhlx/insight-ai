'use client'

import { useState, useEffect, useRef, KeyboardEvent, ChangeEvent } from 'react'

import { Message } from '@/components/messages'
import { MessageType } from '@/lib/types'

import TextareaAutosize from 'react-textarea-autosize'

export function MessagePanel() {
  const [message, setMessage] = useState('')

  let initialMessages: MessageType[] = []
  const [messages, setMessages] = useState(initialMessages)

  const lastMessageRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.target.value)
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  async function handleSend() {
    if (message === '') return

    const newUserMessage: MessageType = {
      role: 'user',
      text: message,
      time: new Date().toLocaleTimeString().replace(/(.*)\D\d+/, '$1'),
    }

    setMessages([...messages, newUserMessage])

    setMessage('')

    const botResponse = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ messages: [...messages, newUserMessage] }),
    })

    const { body } = await botResponse.json()

    const newBotMessage: MessageType = {
      role: 'assistant',
      text: body,
      time: new Date().toLocaleTimeString().replace(/(.*)\D\d+/, '$1'),
    }

    setMessages((messages) => [...messages, newBotMessage])
  }

  return (
    <main className='mb-20 flex-grow overflow-y-auto p-4'>
      <div className='space-y-4'>
        <Message
          role='assistant'
          message='Hello, my name is King Solomon. How can I help you?'
          time={new Date().toLocaleTimeString().replace(/(.*)\D\d+/, '$1')}
        />
        {messages.map((message, index) => (
          <Message
            role={message.role}
            key={index}
            message={message.text}
            time={message.time}
            ref={index === messages.length - 1 ? lastMessageRef : null}
          />
        ))}
      </div>
      <footer className='h-22 fixed bottom-0 left-0 w-full bg-slate-700 p-4'>
        <div className='flex items-center'>
          <TextareaAutosize
            id='messageInput'
            className='flex-grow resize-none rounded-lg border-none bg-slate-600 p-2 text-lg text-white outline-none focus:border-none focus-visible:border-none'
            placeholder='Your message...'
            rows={1}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          ></TextareaAutosize>
          <button
            className='ml-2 rounded-lg bg-slate-700 p-2 text-white'
            onClick={handleSend}
          >
            Send
          </button>
        </div>
      </footer>
    </main>
  )
}
