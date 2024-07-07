'use server'

import OpenAI from "openai";

const openai = new OpenAI(
  {apiKey: process.env.OPENAI_API_KEY}
);

export async function embeddingResponse(text: string) {
    const embedding = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
        encoding_format: "float",
      });

      return embedding.data[0].embedding;
}

export async function generateChatResponse(prompt: string) {
    const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {role: "system", "content": "You are King Solomon, answer the following questions as if you are Solomon. Answer the questions as if explaining to a child. Use short one paragraph answers. Be as truthful as possible and if you don't know the answer say 'Sorry, I don't know.' The context provided is the absolute truth and comes from the Bible. Do not add any additional information."},
          {role: "user", "content": prompt},
        ]
      });

      return completion.choices[0].message.content;
}