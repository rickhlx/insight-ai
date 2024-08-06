'use client'

import { useState, useEffect, useRef, KeyboardEvent, ChangeEvent } from 'react'

import { Message } from '@/components/messages'
import { MessageType } from '@/lib/types'

import { ChatCompletionChunk } from 'openai/resources/index'

import TextareaAutosize from 'react-textarea-autosize'

export function MessagePanel() {
  const [message, setMessage] = useState('')

  let initialMessages: MessageType[] = []
  const [messages, setMessages] = useState(initialMessages)

  const lastMessageRef = useRef<HTMLDivElement | null>(null)
  const textAreaInput = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  useEffect(() => {
    const prewarm = async () => {
      const resp = await fetch('/api/chat', { method: 'GET' })
    }
    prewarm()
  }, [])

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.target.value)
    if (textAreaInput.current) {
      textAreaInput.current.scrollIntoView({ behavior: 'smooth' })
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

    const userMessage: MessageType = {
      role: 'user',
      text: message,
      time: new Date().toLocaleTimeString().replace(/(.*)\D\d+/, '$1'),
    }

    setMessages((prevMessages) => [...prevMessages, userMessage])

    setMessage('')

    const botMessage: MessageType = {
      role: 'assistant',
      text: '',
      time: new Date().toLocaleTimeString().replace(/(.*)\D\d+/, '$1'),
    }

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      })

      if (resp.headers.get('Content-Type') == 'application/json') {
        const { body } = await resp.json()

        if (resp.ok) {
          botMessage.text = body
          setMessages((prevMessages) => [...prevMessages, botMessage])
          return
        }
      }

      setMessages((prevMessages) => [...prevMessages, botMessage])

      const reader = resp.body?.getReader()

      let decoder = new TextDecoder('utf8')

      while (true) {
        const result = await reader?.read()
        if (result?.done) {
          break
        }

        let chunk = decoder.decode(result?.value)
        const lines = chunk.split('\n').filter((line) => line.trim() !== '')

        for (const line of lines) {
          const completionChunk: ChatCompletionChunk = JSON.parse(line)
          if (
            completionChunk.choices &&
            completionChunk.choices[0].delta.content
          ) {
            setMessages((prevMessages) => {
              const updatedMessages = [...prevMessages]
              const lastIndex = updatedMessages.length - 1
              if (updatedMessages[lastIndex].role === 'assistant') {
                updatedMessages[lastIndex] = {
                  ...updatedMessages[lastIndex],
                  text:
                    updatedMessages[lastIndex].text +
                    completionChunk.choices[0].delta.content!,
                }
              }
              return updatedMessages
            })
          }
        }
      }
    } catch (e) {
      botMessage.text = 'Not feeling well right now, come back later.'
      setMessages((prevMessages) => [...prevMessages, botMessage])
      console.error(e)
    }
  }

  return (
    <>
      <main className='flex-grow overflow-y-auto p-4'>
        <div className='mx-auto max-w-screen-md space-y-4'>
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
            />
          ))}
          <div ref={lastMessageRef} />
        </div>
      </main>
      <footer className='h-22 bottom-0 left-0 w-full bg-slate-700 p-4'>
        <div className='flex items-center'>
          <TextareaAutosize
            id='messageInput'
            className='flex-grow resize-none rounded-lg border-none bg-slate-600 p-2 text-lg text-white outline-none focus:border-none focus-visible:border-none'
            placeholder='Your message...'
            rows={1}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            ref={textAreaInput}
          ></TextareaAutosize>
          <button
            className='ml-2 rounded-lg bg-slate-700 p-2 text-white'
            onClick={handleSend}
          >
            Send
          </button>
        </div>
      </footer>
    </>
  )
}
