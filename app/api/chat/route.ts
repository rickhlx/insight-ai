import { generateChatResponse } from '@/lib/openai'
import { generatePrompt } from './bot'

export const runtime = 'edge'

export async function POST(req: Request) {
  const { messages } = await req.json()

  const lastMessage = messages.pop()

  const prompt = await generatePrompt(lastMessage.text)

  messages.push({
    role: lastMessage.role,
    text: prompt,
    time: lastMessage.time,
  })

  messages.forEach((message: any, index: number) => {
    messages[index] = {
      role: message.role,
      content: message.text,
    }
  })

  const response = await generateChatResponse(messages)

  return Response.json({
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(response),
  })
}
