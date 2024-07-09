'use client';

import { Message } from '@/components/messages';
import { useState } from 'react';

interface Message {
  role: 'assistant' | 'user';
  text: string;
  time: string;
}

export function MessagePanel() {
  let initialMessages: Message[] = [];

  const [messages, setMessages] = useState(initialMessages);

  async function sendMessage(e: any) {
    const message = e.target.value;

    if (message === '') return;

    const newUserMessage: Message = {
      role: 'user',
      text: message,
      time: new Date().toLocaleTimeString().replace(/(.*)\D\d+/, '$1'),
    };

    setMessages((m) => [...messages, newUserMessage]);

    const botResponse = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ messages: [...messages, newUserMessage] }),
    });

    const { body } = await botResponse.json();

    const newBotMessage: Message = {
      role: 'assistant',
      text: body,
      time: new Date().toLocaleTimeString().replace(/(.*)\D\d+/, '$1'),
    };

    setMessages((m) => [...messages, newBotMessage]);
  }

  return (
    <>
      <div className="h-full flex flex-col py-5 mx-auto max-w-screen-md">
        <Message
          role="assistant"
          message="Hello, my name is King Solomon. How can I help you?"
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
      </div>
      <div className="flex flex-row bg-slate-700 p-2 h-24">
        <input
          type=""
          name="message"
          id="message"
          className="block w-full h-full border-0 pl-10 text-lg placeholder:text-gray-400 text-white bg-slate-700 hover:border-slate-700"
          placeholder="Your message here..."
          onKeyDown={(e) => (e.keyCode === 13 ? sendMessage(e) : null)}
        />
      </div>
    </>
  );
}
