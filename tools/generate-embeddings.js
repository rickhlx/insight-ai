const request = require('request')
const cheerio = require('cheerio')
const crypto = require('crypto')
const dotenv = require('dotenv')
const yaml = require('js-yaml')
const fs = require('fs')

import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'

dotenv.config({ path: `.env.production`, override: true })

// load article sources into a variable
const sources = yaml.load(
  fs.readFileSync('sources/article-sources-insight.yaml', 'utf8')
)

// This function scrapes through the article and returns a list of text
// for each paragraph
function getArticleFromSource(url) {
  return new Promise((resolve, reject) => {
    // Request the page from the source
    request(url, (error, response, html) => {
      if (error) {
        reject(error)
        return
      }

      // Return if we are not able to get the page
      if (response.statusCode !== 200) {
        reject(new Error(`Invalid status code: ${response.statusCode}`))
        return
      }

      // Scrape the page for the information we need
      const $ = cheerio.load(html)

      // Get the article metadata
      const articleId = $('article #docId').attr('value')
      const articleTitle = $('article #contentTitle').attr('value')
      const articleParent = $('article #parentTitle').attr('value')
      const articleShareUrl = $('article #shareBaseUrl').attr('value')
      const articleCitation = $('#documentCitationInformation strong').text()

      // Hash the article data to check when content changed
      const articleText = $('article .sb')
      const articleChecksum = crypto
        .createHash('sha256')
        .update(articleText.text())
        .digest('hex')

      // Save each relevant section of the article into a list
      const articleSections = []
      $('article .sb').each(function () {
        // Cleanup the text removing whitespace and paragraph numbers
        let sectionText = $(this).text().replace(/\s+/g, ' ').trim()
        sectionText = sectionText.replace(/^\d+\.?\s?/g, '')
        const sectionId = $(this).attr('data-pid')
        articleSections.push({ sectionText, sectionId })
      })
      resolve({
        error: null,
        articleId,
        articleTitle,
        articleParent,
        articleShareUrl,
        articleCitation,
        articleChecksum,
        articleSections,
      })
    })
  })
}

async function generateEmbeddings() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY ||
    !process.env.OPENAI_API_KEY
  ) {
    return console.log(
      'Environment variables NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and OPENAI_API_KEY are required: skipping embeddings generation'
    )
  }

  const supabaseClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  )

  console.log(`Saving articles from ${Object.keys(sources).length} type`)

  for (const source in sources) {
    console.log(`[${source}] Checking which articles are new or have changed`)
    for (const article of sources[source]) {
      const url = article
      try {
        const {
          error: getArticleFromSourceError,
          articleId,
          articleTitle,
          articleParent,
          articleShareUrl,
          articleCitation,
          articleChecksum,
          articleSections,
        } = await getArticleFromSource(url)

        if (getArticleFromSourceError) {
          throw getArticleFromSourceError
        }

        // Skip articles that are too small
        if (articleSections.length <= 1) {
          continue
        }

        // Check for existing article in DB and compare checksums
        const { error: fetchArticleError, data: existingArticle } =
          await supabaseClient
            .from('articles')
            .select('id, checksum')
            .filter('id', 'eq', articleId)
            .limit(1)
            .maybeSingle()

        if (fetchArticleError) {
          throw fetchArticleError
        }

        if (existingArticle?.checksum === articleChecksum) {
          console.log(`[${articleTitle}] Article embeddings already loaded.`)
          continue
        }

        if (existingArticle) {
          console.log(
            `[${articleTitle}] checksum does not match, regenerating embeddings`
          )

          const { error: deleteArticleSectionError } = await supabaseClient
            .from('article_sections')
            .delete()
            .filter('article_id', 'eq', existingArticle.id)

          if (deleteArticleSectionError) {
            throw deleteArticleSectionError
          }
        }

        // Create/update page record. Intentionally clear checksum until we
        // have successfully generated all page sections.
        const { error: upsertArticleError, data: article } =
          await supabaseClient
            .from('articles')
            .upsert(
              {
                checksum: null,
                id: articleId,
                title: articleTitle,
                parent: articleParent,
                citation: articleCitation,
                url: articleShareUrl,
              },
              { onConflict: 'id' }
            )
            .select()
            .limit(1)
            .single()

        if (upsertArticleError) {
          throw upsertArticleError
        }

        console.log(
          `[${articleTitle}] Adding ${articleSections.length} article sections (with embeddings)`
        )

        for (const section in articleSections) {
          const articleSection = articleSections[section]

          // Skip sections with little or no content
          if (articleSection.sectionText.length < 5) {
            continue
          }

          try {
            const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

            // Generate the embedding, using the article title to
            // get more accurate embedding comparisons.
            const embeddingResponse = await openai.embeddings.create({
              model: 'text-embedding-3-small',
              input: `${articleTitle}: ${articleSection.sectionText}`,
              encoding_format: 'float',
            })

            const { error: insertArticleSectionError, data: section } =
              await supabaseClient
                .from('article_sections')
                .insert({
                  article_id: articleId,
                  content: articleSection.sectionText,
                  embedding: embeddingResponse.data[0].embedding,
                  pid: articleSection.sectionId,
                })
                .select()
                .limit(1)
                .single()
            if (insertArticleSectionError) {
              throw insertArticleSectionError
            }
          } catch (err) {
            console.error(`Failed to generate embeddings for ${articleTitle}`)
            throw err
          }
        }
        // Set article checksum so that we know this article was stored successfully
        const { error: updateArticleError } = await supabaseClient
          .from('articles')
          .update({ checksum: articleChecksum })
          .filter('id', 'eq', articleId)

        if (updateArticleError) {
          throw updateArticleError
        }
      } catch (err) {
        console.error(
          `One/multiple of its article sections failed to store properly. Article has been marked with null checksum to indicate that it needs to be re-generated.`
        )
        console.error(err)
      }
    }
  }

  console.log('Embedding generation complete')
}

async function main() {
  await generateEmbeddings()
}

main().catch((err) => console.error(err))
