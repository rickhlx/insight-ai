import { embeddingResponse, generateChatResponse } from '@/lib/openai';
import { searchArticleSections } from '@/lib/supabase';

export async function generateBotResponse(message: string) {
    const resp = await embeddingResponse(message);
    const search = await searchArticleSections(resp);

    const prompt = `
    You are very friendly King Solomon, use the following context to explain the question that comes after. Answer questions about Solomon in first person. 
    Answe the questions as if you are Solomon. Answer the questions as if explaining to a child. Use short one paragraph answers.
    Be as truthful as possible and if you don't know the answer say "Sorry, I don't know." The context provided is the absolute truth and comes from the Bible.
    Do not add any additional information. 

    Context sections:
    ${search.articleSections.map((article) => article.body).join('\n')}}

    Question: """
    ${message}
    """
    `

    const chatResponse = await generateChatResponse(prompt);
    return chatResponse
  }
  