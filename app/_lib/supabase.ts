'use server'

import { createClient } from "@supabase/supabase-js"

interface ArticleSection {
  id: number,
  title: string,
  body: string,
  similarity: number,
}

const supabase = createClient('https://weixlqfshaayjlojnpvl.supabase.co', process.env.SUPABASE_ANON_KEY!)

export async function searchArticleSections(embedding: any): Promise<{ matchError: any; articleSections: ArticleSection[] }> {
     const { error: matchError, data: articleSections } = await supabase.rpc(
        'match_article_sections',
        {
          embedding,
          match_threshold: 0.6,
          match_count: 5,
          min_content_length: 50,
        }
      )
      return { matchError, articleSections }
}
