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

export async function generateChatResponse(messages: any) {
    const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: messages,
      });

      return completion.choices[0].message.content;
}