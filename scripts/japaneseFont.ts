import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { create } from 'fontkitten'

export const fontPath = 'src/assets/fonts/noto-serif-jp-kana.woff2'

export function japaneseCharacters(text: string) {
  return (
    text.match(
      /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff01-\uff9f]/gu,
    ) ?? []
  )
}

export function requiredCharacters() {
  const characters = new Set('、。「」『』（）　')

  for (let code = 0x3041; code <= 0x30ff; code++) {
    if (code !== 0x3097 && code !== 0x3098) {
      characters.add(String.fromCodePoint(code))
    }
  }

  const files = globSync('src/**/*.{astro,ts,tsx,json,md,mdx}', {
    exclude: ['**/__tests__/**'],
  })
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const character of japaneseCharacters(text)) characters.add(character)
  }

  return [...characters].sort().join('')
}

export function missingCharacters(buffer: Buffer, text: string) {
  const font = create(buffer)
  if (font.isCollection || font.type !== 'WOFF2') {
    throw new Error('Se esperaba una fuente WOFF2 individual.')
  }
  return [...text].filter((char) => {
    const code = char.codePointAt(0)
    return code === undefined || !font.hasGlyphForCodePoint(code)
  })
}

export async function generateJapaneseFont(outputPath: string) {
  const { default: subsetFont } = await import('subset-font')
  const response = await fetch(
    'https://cdn.jsdelivr.net/fontsource/fonts/noto-serif-jp@6.0.2/japanese-400-normal.woff2',
    { integrity: 'sha256-wwz7xEAwGvxFGiEe+KWugEyqj2SeFHa5vVAkT6NwncY=' },
  )
  if (!response.ok) throw new Error(`Fontsource HTTP ${response.status}`)

  const characters = requiredCharacters()
  const original = Buffer.from(await response.arrayBuffer())
  const subset = await subsetFont(original, characters, {
    targetFormat: 'woff2',
    preserveNameIds: [0, 13, 14],
  })
  const missing = missingCharacters(subset, characters)
  if (missing.length) {
    throw new Error(
      `Faltan caracteres en la fuente generada: ${missing.join(' ')}`,
    )
  }

  writeFileSync(outputPath, subset)
  console.log(
    `${outputPath} · ${[...characters].length} caracteres · ${subset.length} bytes`,
  )
}

if (import.meta.main) await generateJapaneseFont(fontPath)
