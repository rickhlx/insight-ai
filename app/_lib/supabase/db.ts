import { createClient } from './server'

interface ArticleSection {
    id: number,
    title: string,
    body: string,
    similarity: number,
  }

export async function searchArticleSections(embedding: any): Promise<{ matchError: any; articleSections: ArticleSection[] }> {
    const supabase = createClient()

    const { error: matchError, data: articleSections } = await supabase.rpc(
       'match_article_sections',
       {
         embedding,
         match_threshold: 0.6,
         match_count: 5,
         min_content_length: 50,
       }
     )
     console.log(articleSections)
     return { matchError, articleSections }
}
