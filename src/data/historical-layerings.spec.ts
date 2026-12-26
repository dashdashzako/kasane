import { describe, expect, it } from 'vitest'

import type { Color } from './colors'

import {
  caveatOf,
  findLayering,
  type HistoricalLayering,
  historicalLayerings,
  nameInText,
  robesOf,
  seasonAt,
  seasonsFrom,
  type TextId,
  versionOf,
  whenOf,
} from './historical-layerings'

const layering = (id: string) => findLayering(id) as HistoricalLayering
const slugs = (id: string, text?: TextId) =>
  robesOf(versionOf(layering(id), text)).map(({ color }) => color.hepburn)

describe('historical layerings', () => {
  it('have their own address each', () => {
    expect(historicalLayerings).toHaveLength(66)
    expect(new Set(historicalLayerings.map(({ id }) => id)).size).toBe(66)
  })

  it.each(historicalLayerings.map((item) => [item.id, item] as const))(
    'dresses %s in colours of the site',
    (_, item) => {
      for (const version of item.versions) {
        const robes = robesOf(version)

        expect(robes.length).toBeGreaterThanOrEqual(5)
        expect(robes.length).toBeLessThanOrEqual(9)
        expect(robes.every(({ color }) => color)).toBe(true)
        // Linings, when there are any, are given for every robe but the unlined one.
        expect(
          version.linings ? robesOf({ ...version, robes: version.linings }) : robes,
        ).toHaveLength(robes.length)
        expect(item.versions.filter(({ text }) => text === version.text)).toHaveLength(1)
        expect(whenOf(item, version)).toMatch(/\.$/)
        expect(!version.near || findLayering(version.near)).toBeTruthy()
      }
    },
  )

  it('go from the outer robe to the unlined one', () => {
    const robes = robesOf(versionOf(layering('hana-yamabuki')))

    expect(robes.map(({ name }) => name)).toEqual([...Array(5).fill('淡朽葉'), '青'])
    expect(robes[0]).toMatchObject({ lining: { name: '黄' }, unlined: false })
    expect(robes[5]).toMatchObject({ lining: null, unlined: true })
  })

  it('leave out linings of the same colour', () => {
    expect(robesOf(versionOf(layering('ao-momiji')))[0]?.lining).toBeNull()
  })

  it('differ from one text to the other', () => {
    expect(slugs('koubai-no-nioi')[0]).toBe('usuzakura')
    expect(slugs('koubai-no-nioi', 'nyokan')[0]).toBe('koubaiiro')
    expect(slugs('mina-kurenai', 'donge')).toEqual(slugs('mina-kurenai'))
  })
})

describe('whenOf', () => {
  it.each([
    ['murasaki-no-nioi', 'masasuke', 'From the Gosechi dances to spring.'],
    ['fuji', 'nyokan', 'In the third and fourth months.'],
    ['fuji', 'donge', 'This text gives no season. The older text does: from the fourth month.'],
    [
      'kaba-zakura',
      'donge',
      'This text gives no season. The older text does: until the third month.',
    ],
    [
      'utsuroi-giku',
      'donge',
      'This text gives no season. The older text does: from the tenth month to the Gosechi dances.',
    ],
    ['yamabuki', 'donge', 'This text gives no season. Placed with 山吹の匂, a close name.'],
    ['rindou', 'donge', 'This text gives no season, and no older text has this name.'],
  ])('says when to wear %s after %s', (id, text, expected) => {
    expect(whenOf(layering(id), versionOf(layering(id), text))).toBe(expected)
  })
})

describe('caveatOf', () => {
  it('tells what is guessed', () => {
    const { versions } = layering('hana-tachibana')

    expect(caveatOf(versions[0]!)).toMatch(/^The text names colours/)
    expect(caveatOf(versions[1]!)).toMatch(/^The outer colour is hard to read.+Five are drawn/)
  })
})

describe('nameInText', () => {
  it('gives the old name of a colour that has another one here', () => {
    const [outer] = robesOf(versionOf(layering('hana-yamabuki')))

    expect(nameInText(outer!, outer!.color)).toBe('for 淡朽葉')
    expect(nameInText(outer!, { hepburn: 'aiiro' } as Color)).toBeNull()
  })

  it('says nothing when both names are the same', () => {
    const [outer] = robesOf(versionOf(layering('mina-kurenai')))
    const [vermilion] = robesOf(versionOf(layering('tsutsuji'), 'donge'))

    expect(nameInText(outer!, outer!.color)).toBeNull()
    expect(nameInText(vermilion!, vermilion!.color)).toBeNull()
  })
})

describe('seasons', () => {
  it.each([
    ['2026-01-10', 'spring'],
    ['2026-05-20', 'summer'],
    ['2026-08-01', 'autumn'],
    ['2026-11-20', 'winter'],
    ['2026-12-25', 'spring'],
  ])('puts %s in %s', (date, season) => {
    expect(seasonAt(new Date(`${date}T12:00`))).toBe(season)
  })

  it('start from the current one and end with the undated ones', () => {
    expect(seasonsFrom('autumn').map(({ id }) => id)).toEqual([
      'autumn',
      'winter',
      'spring',
      'summer',
      'celebrations',
      'unknown',
    ])
  })
})
