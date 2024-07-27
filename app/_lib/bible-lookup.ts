import { load } from 'cheerio'
import logger from './logger'

export async function lookupBibleVerse(args: any) {
  const verse = args.scripture
  logger.info(`Looking up Bible verse: ${verse}`)

  const encodedVerseURI = `https://wol.jw.org/en/wol/l/r1/lp-e?q=${encodeURIComponent(verse)}`
  logger.debug(`Encoded Verse URI: ${encodedVerseURI}`)
  try {
    const resp = await fetch(encodedVerseURI)
    if (!resp.ok) {
      throw new Error('Failed to fetch Bible verse')
    }
    const html = await resp.text()
    const $ = load(html)
    $('.b').remove()
    $('.fn').remove()
    const verseText = $('.pub-nwtsty > article').text().trim()
    return verseText
  } catch (e) {
    logger.error(`Failed to lookup Bible verse: ${e}`)
  }
}
