import { load } from 'cheerio'

export async function lookupBibleVerse(args: any) {
  const verse = args.scripture
  console.info(`Looking up Bible verse: ${verse}`)

  const encodedVerseURI = `https://wol.jw.org/en/wol/l/r1/lp-e?q=${encodeURIComponent(verse)}`
  console.debug(`Encoded Verse URI: ${encodedVerseURI}`)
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

    const verseResponse = {
      verse: verse,
      link: encodedVerseURI,
      text: verseText,
    }
    return JSON.stringify(verseResponse)
  } catch (e) {
    console.error(`Failed to lookup Bible verse: ${e}`)
  }
}
