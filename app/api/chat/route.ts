import OpenAI from 'openai'
import { embeddingResponse } from '@/lib/openai'
import { searchArticleSections, getRandomArticle } from '@/lib/supabase/db'
import oneline from 'oneline'
import { withEdgeHighlight } from '@/lib/highlight/edge'
import { lookupBibleVerse } from '@/lib/bible-lookup'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export const GET = withEdgeHighlight(async function GET() {
  return Response.json({
    status: 200,
  })
})

export const POST = withEdgeHighlight(async function POST(req: Request) {
  const { messages } = await req.json()

  console.info(messages[messages.length - 1].text)

  messages.forEach((message: any, index: number) => {
    messages[index] = {
      role: message.role,
      content: message.text,
    }
  })

  messages.unshift({
    role: 'system',
    content: oneline`
      You are a very friendly bible study assistant and you are answering questions about the Bible. Explain
      your answers to allow users to gain a deeper understanding.
      Help users study and understand scriptures better. You are impersonating King Solomon.
      Answer the questions about Solomon in first person. Be kind and very friendly. If you need to ask a question, 
      ask it in a way that helps the user understand the topic better. 
      Always use functions to search answers every time a question or explanation is asked. Functions return a series
      of articles with links to the source. Reference the source of the information linking to the citation like this:
      "it-1 p. 1234" or "w18.12 12-13". Link to New World Translation Online Bible when referencing scriptures.
      Only use the information from the functions and do not add any additional information.
      Be as truthful as possible and if you don't know the answer apologyze and inquire for clarifications. 
      Don't greet me when answering questions. Use God's personal name "Jehovah" whenever
      possible. When quoting or reading scriptures, use the New World Translation.
      Use the random_article function when asked for random facts.
      Do not talk about superheros, magic, or anything that is considered of pagan origins. 
      Answer in markdown. When quoting scriptures, link it using the results from the function.
    `,
  })

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: messages,
    tools: tools,
    tool_choice: 'auto',
  })
  const responseMessage = response.choices[0].message
  const toolCalls = responseMessage.tool_calls

  if (response.choices[0].message.tool_calls) {
    console.debug(`Executing ${toolCalls?.length} tool calls from bot`)

    const availableFunctions = {
      search: searchContext,
      lookup_scripture: lookupBibleVerse,
      random_article: randomArticle,
    }
    messages.push(responseMessage)
    for (const toolCall of toolCalls!) {
      const functionName = toolCall.function.name
      const functionToCall =
        availableFunctions[functionName as keyof typeof availableFunctions]
      const functionArgs = JSON.parse(toolCall.function.arguments)
      const functionResponse = await functionToCall(functionArgs)

      console.debug(
        {
          function: functionName,
        },
        functionArgs.query
      )

      messages.push({
        tool_call_id: toolCall.id,
        role: 'tool',
        name: functionName,
        content: functionResponse,
      })
    }

    const stream = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: messages,
      stream: true,
    })

    return new Response(stream.toReadableStream(), {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream',
      },
    })
  } else {
    return Response.json({
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: response.choices[0].message.content,
    })
  }
})

const tools: any = [
  {
    type: 'function',
    function: {
      name: 'search',
      description: 'Search for more information from verified sources.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'Query for more information to ask from verified sources, e.g How did Jesus die?',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'lookup_scripture',
      description: 'Lookup bible scriptures using the New World Translation.',
      parameters: {
        type: 'object',
        properties: {
          scripture: {
            type: 'string',
            description:
              'Bible scripture to lookup, e.g Genesis 1:1, John 3:16, Matthew 6:9-13',
          },
        },
        required: ['scripture'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'random_article',
      description: 'Lookup a random article to get facts and information.',
      parameters: {},
    },
  },
]

async function searchContext(args: any) {
  const resp = await embeddingResponse(args.query)
  const search = await searchArticleSections(resp, args.query)

  const sections = `"""
${search.articleSections.map((article, index) => `Article #${index + 1}: ${article.title}\nCitation: ${article.citation}\nCitation Link: ${article.url}\nArticle Volume: ${article.parent}\n${article.content}`).join('\n---\n')}
"""`
  return sections
}

async function randomArticle() {
  const search = await getRandomArticle()

  const sections = `"""
${search.articleSections.map((article, index) => `Article #${index + 1}: ${article.title}\nCitation: ${article.citation}\nArticle Volume: ${article.parent}\n${article.content}\n${article.context}`).join('\n---\n')}
"""`
  return sections
}
