import { mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import subsetFont from 'subset-font'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  fontPath,
  generateJapaneseFont,
  japaneseCharacters,
  missingCharacters,
  requiredCharacters,
} from '../japaneseFont'

describe('Japanese font subset', () => {
  const font = readFileSync(fontPath)

  it('extracts Japanese text and punctuation from mixed content', () => {
    expect(japaneseCharacters('<p>Progreso 進捗、あキ𠮷</p>')).toEqual([
      '進',
      '捗',
      '、',
      'あ',
      'キ',
      '𠮷',
    ])
    expect(japaneseCharacters('Solo español')).toEqual([])
  })

  it('covers the kana blocks and Japanese text used in the site', () => {
    const required = requiredCharacters()
    expect(required).toMatch(/\p{Script=Han}/u)
    expect(required).toContain('ゔ')
    expect(required).toContain('ヷ')
    expect(
      missingCharacters(font, required),
      'Ejecuta pnpm run font:generate',
    ).toEqual([])
  })

  it('reports missing characters without splitting surrogate pairs', () => {
    expect(missingCharacters(font, 'あ𠮷キ')).toEqual(['𠮷'])
  })

  it('rejects a valid font in a format other than WOFF2', async () => {
    const sfnt = await subsetFont(font, 'あ', { targetFormat: 'sfnt' })
    expect(() => missingCharacters(sfnt, 'あ')).toThrow('WOFF2')
  })

  describe('generateJapaneseFont', () => {
    let outputPath: string

    beforeEach(({ onTestFinished }) => {
      const directory = mkdtempDisposableSync(join(tmpdir(), 'kirakana-font-'))
      onTestFinished(() => directory.remove())
      outputPath = join(directory.path, 'subset.woff2')
      writeFileSync(outputPath, 'previous font')
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('writes a WOFF2 covering all required characters', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(font))
      const log = vi.spyOn(console, 'log').mockImplementation(() => {})

      await generateJapaneseFont(outputPath)

      const subset = readFileSync(outputPath)
      expect(missingCharacters(subset, requiredCharacters())).toEqual([])
      expect(log).toHaveBeenCalledWith(expect.stringContaining(outputPath))
    })

    it('keeps the previous file when the download fails', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(null, { status: 503 }),
      )

      await expect(generateJapaneseFont(outputPath)).rejects.toThrow(
        'Fontsource HTTP 503',
      )
      expect(readFileSync(outputPath, 'utf8')).toBe('previous font')
    })

    it('keeps the previous file and identifies missing glyphs', async () => {
      const partial = await subsetFont(font, 'あ', { targetFormat: 'woff2' })
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(new Uint8Array(partial)),
      )

      await expect(generateJapaneseFont(outputPath)).rejects.toThrow(
        /Faltan caracteres.*キ/,
      )
      expect(readFileSync(outputPath, 'utf8')).toBe('previous font')
    })
  })
})
