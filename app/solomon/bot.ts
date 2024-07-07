import { embeddingResponse } from './openai';
import { searchArticleSections } from './supabase';

export async function generateBotResponse(message: string) {
    const resp = await embeddingResponse(message);
    const search = await searchArticleSections(resp);
  }
  