import Anthropic from '@anthropic-ai/sdk'
const request = require('request')
const cheerio = require('cheerio')
const crypto = require('crypto')
const dotenv = require('dotenv')
const yaml = require('js-yaml')
const fs = require('fs')

import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'

dotenv.config({ path: `.env.production`, override: true })

const DOCUMENT_CONTEXT_PROMPT = (doc_content) => `
    <document>
    ${doc_content}
    </document>
`

const CHUNK_CONTEXT_PROMPT = (chunk_content) => `
Here is the chunk we want to situate within the whole document
<chunk>
${chunk_content}
</chunk>

Please give a short succinct context to situate this chunk within the overall document for the purposes of improving search retrieval of the chunk.
Answer only with the succinct context and nothing else.
`

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY, // This is the default and can be omitted
})

const sources = yaml.load(
  fs.readFileSync('sources/beliefs-clarified.yaml', 'utf8')
)

async function main() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY ||
    !process.env.OPENAI_API_KEY ||
    !process.env.ANTHROPIC_API_KEY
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
          articleTextRaw,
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
        if (articleSections.length <= 0) {
          console.log(`[${articleTitle}] Article has no sections`)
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

            const { contextualized_text } = await situate_context(
              articleTextRaw,
              articleSection.sectionText
            )

            // Generate the embedding, using the article title to
            // get more accurate embedding comparisons.
            const embeddingResponse = await openai.embeddings.create({
              model: 'text-embedding-3-small',
              input: `${articleSection.sectionText}\n\n${contextualized_text}`,
              encoding_format: 'float',
            })

            const { error: insertArticleSectionError, data: section } =
              await supabaseClient
                .from('article_sections')
                .insert({
                  article_id: articleId,
                  content: articleSection.sectionText,
                  embedding: embeddingResponse.data[0].embedding,
                  context: contextualized_text,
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

main()

async function situate_context(doc_content, chunk_content) {
  const message = await client.beta.promptCaching.messages.create({
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: DOCUMENT_CONTEXT_PROMPT(doc_content),
            cache_control: { type: 'ephemeral' },
          },
          { type: 'text', text: CHUNK_CONTEXT_PROMPT(chunk_content) },
        ],
      },
    ],
    model: 'claude-3-haiku-20240307',
    temperature: 0,
  })

  //   console.log('input tokens', message.usage.input_tokens)
  //   console.log('output_tokens', message.usage.output_tokens)
  //   console.log(
  //     'cache creation input tokens',
  //     message.usage.cache_creation_input_tokens
  //   )
  //   console.log('cache read input tokens', message.usage.cache_read_input_tokens)

  return { contextualized_text: message.content[0].text }
}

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
      const articleText = $('article .bodyTxt p[data-pid]').not('.qu')
      const articleTextRaw = articleText.text()
      const articleChecksum = crypto
        .createHash('sha256')
        .update(articleText.text())
        .digest('hex')

      // Save each relevant section of the article into a list
      const articleSections = []
      $('article .bodyTxt p[data-pid]')
        .not('.qu')
        .each(function () {
          // Cleanup the text removing whitespace and paragraph numbers
          let sectionText = $(this).text().replace(/\s+/g, ' ').trim()
          sectionText = sectionText.replace(/^\d+\.?\s?/g, '')
          const sectionId = $(this).attr('data-pid')
          articleSections.push({ sectionText, sectionId })
        })
      resolve({
        error: null,
        articleId,
        articleTextRaw,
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
