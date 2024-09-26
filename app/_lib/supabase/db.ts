import { createClient } from './server'

interface ArticleSection {
  title: string
  parent: string
  citation: string
  url: string
  content: string
  similarity: number
  text_rank: number
  combined_score: number
}

interface RandomArticleSection {
  title: string
  parent: string
  citation: string
  content: string
  context: string
  pid: number
}

export async function searchArticleSections(
  embedding: any,
  search_query: string
): Promise<{ matchError: any; articleSections: ArticleSection[] }> {
  const supabase = createClient()

  const { error: matchError, data: articleSections } = await supabase.rpc(
    'match_article_sections_with_text_search',
    {
      embedding,
      match_count: 25,
      min_content_length: 50,
      search_query,
    }
  )
  return { matchError, articleSections }
}

export async function getRandomArticle(): Promise<{
  matchError: any
  articleSections: RandomArticleSection[]
}> {
  const supabase = createClient()

  const { error: matchError, data: articleSections } = await supabase.rpc(
    'get_random_article_sections'
  )
  return { matchError, articleSections }
}
