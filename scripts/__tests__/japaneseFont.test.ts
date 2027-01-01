import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  fontPath,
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
})
