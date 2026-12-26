import { type Color, findColorByHepburn } from './colors'

export type TextId = 'donge' | 'masasuke' | 'nyokan'

/** A bibliographic reference. */
export type Reference = {
  author: string
  /** A page about the author. */
  authorHref?: string
  date?: string
  href: string
  /** The library, the site or the study it was read in. */
  location: string
  /** What to know about the reference itself. */
  note?: string
  /** A page of a site, whose title goes in quotes, rather than a work of its own. */
  page?: boolean
  title: string
  /** The title in Japanese. */
  titleKanji?: string
}

export type SourceText = Reference & {
  id: TextId
  /** Short name of the period, to choose between the versions of a layering. */
  label: string
}

/** The court dress manuals that the layerings come from, oldest first. */
export const texts: readonly SourceText[] = [
  {
    author: 'Minamoto no Masasuke',
    date: 'Late twelfth century',
    href: 'http://www.kariginu.jp/kikata/5-2.htm',
    id: 'masasuke',
    label: 'Late Heian',
    location: 'Transcribed and tabulated by Hachijou Tadamoto',
    title: 'Masasuke shouzokushou',
    titleKanji: '満佐須計装束抄',
  },
  {
    author: 'Ichijou Kanera',
    date: 'Ca. 1481',
    href: 'https://dl.ndl.go.jp/pid/2541389',
    id: 'nyokan',
    label: '1481',
    location: 'Manuscript copy, National Diet Library, Tokyo',
    title: 'Nyokan kazarishou',
    titleKanji: '女官飾抄',
  },
  {
    author: 'Shoushuu, Princess (attributed)',
    date: 'Dated 1539',
    href: 'https://rmda.kulib.kyoto-u.ac.jp/item/rb00006076',
    id: 'donge',
    label: '1539',
    location: 'Manuscript copy of 1789, Hiramatsu Collection, Main Library, Kyoto University',
    note: 'The attribution is the library’s; the princess was born in 1552, after the date in the text.',
    title: 'Donge-in-dono shouzokushou',
    titleKanji: '曇花院殿装束抄',
  },
]

/** Everything the page owes something to, in alphabetical order. */
export const bibliography: readonly Reference[] = [
  {
    author: 'Bryant, Anthony J.',
    authorHref: 'https://sengokudaimyo.com/anthony-j-bryant',
    href: 'https://sengokudaimyo.com/garb/kasane-no-irome',
    location: 'Sengoku Daimyo',
    note: 'The list that this page started from.',
    page: true,
    title: 'Kasane no irome',
  },
  ...texts,
].sort((a, b) => a.author.localeCompare(b.author, 'en'))

export type SeasonId = 'autumn' | 'celebrations' | 'spring' | 'summer' | 'unknown' | 'winter'

export type Season = { id: SeasonId; kanji: string; label: string }

/** The parts of the court year, in order, then what does not depend on it. */
export const seasons: readonly Season[] = [
  { id: 'winter', kanji: '十月', label: 'From the tenth month' },
  { id: 'spring', kanji: '五節', label: 'From the Gosechi dances to spring' },
  { id: 'summer', kanji: '四月', label: 'From the fourth month' },
  { id: 'autumn', kanji: '五月', label: 'From the fifth month to autumn' },
  { id: 'celebrations', kanji: '祝', label: 'For celebrations, all year' },
  { id: 'unknown', kanji: '不詳', label: 'Season unknown' },
]

/**
 * The names of the texts, and the colour of this site that stands for each. The texts give no
 * shade, so the match is an interpretation.
 */
const dyes = {
  'suou-dark': ['濃蘇芳', 'ebicha'],
  suou: ['蘇芳', 'suou'],
  'suou-light': ['淡蘇芳', 'suoukou'],
  'suou-pale': ['より淡い蘇芳', 'tokiasagi'],
  'kurenai-dark': ['濃紅', 'shinku'],
  kurenai: ['紅', 'kurenai'],
  'kurenai-light': ['淡紅', 'karakurenai'],
  'kurenai-pale': ['より淡い紅', 'usubeni'],
  'koubai-dark': ['濃紅梅', 'imayouiro'],
  koubai: ['紅梅', 'koubaiiro'],
  'koubai-light': ['淡紅梅', 'nijiiro'],
  'koubai-pale': ['より淡い紅梅', 'usuzakura'],
  kuchiba: ['朽葉', 'akakuchibairo'],
  'kuchiba-light': ['淡朽葉', 'anzuiro'],
  'kuchiba-pale': ['より淡い朽葉', 'usukou-2'],
  ki: ['黄', 'tanpopoiro'],
  'ki-light': ['淡黄', 'tankou'],
  ominaeshi: ['女郎花', 'ominaeshi'],
  'moegi-dark': ['濃萌黄', 'hiwamoegi'],
  moegi: ['萌黄', 'moegi'],
  'moegi-light': ['淡萌黄', 'wakanaeiro'],
  'moegi-pale': ['より淡い萌黄', 'wakameiro'],
  'ao-dark': ['濃青', 'fukamidori'],
  ao: ['青', 'tokiwairo'],
  'ao-light': ['淡青', 'usumidori'],
  'murasaki-dark': ['濃紫', 'fukamurasaki'],
  murasaki: ['紫', 'murasaki'],
  'murasaki-light': ['淡紫', 'rindouiro'],
  'murasaki-pale': ['より淡い紫', 'usubudou'],
  usuiro: ['薄色', 'usuiro'],
  shiro: ['白', 'shiro'],
  shu: ['朱', 'ake'],
  ni: ['丹', 'niiro'],
  yamabuki: ['山吹', 'yamabukiiro'],
  'yamabuki-light': ['淡山吹', 'tamagoiro'],
  hanada: ['縹', 'hanadairo'],
  akabana: ['赤花', 'nakabeni'],
  futaai: ['二藍', 'futaai'],
  ebizome: ['葡萄染', 'ebizome'],
  urumi: ['潤み', 'ebiiro'],
  fujiiro: ['藤色', 'fujiiro'],
  'shu-light': ['淡朱', 'akabeni'],
  'shu-dark': ['濃朱', 'shinku'],
} satisfies Record<string, [name: string, hepburn: string]>

/** One text's account of a layering. Robes go from the outside in: `suou*2` is worn twice. */
type Version = {
  /** The unlined robe worn next to the skin, when the text gives one. */
  hitoe?: keyof typeof dyes
  /** The lining of each robe, when it is not of the same colour. */
  linings?: string
  /** For a text without seasons: the layering of a close name whose season it borrows. */
  near?: string
  /** A doubt about the reading. */
  note?: string
  robes: string
  text: TextId
  /** When the text says to wear it, if that is more precise than the season. */
  when?: string
}

export type HistoricalLayering = {
  gloss: string
  id: string
  kanji: string
  name: string
  season: SeasonId
  /** Oldest first. */
  versions: readonly Version[]
}

export const historicalLayerings: readonly HistoricalLayering[] = [
  {
    id: 'suou-no-nioi',
    kanji: '蘇芳の匂',
    name: 'Suou no nioi',
    gloss: 'Sappanwood red, deeper inside',
    season: 'celebrations',
    versions: [
      { text: 'masasuke', robes: 'suou-light*2 suou*2 suou-dark', hitoe: 'ao' },
      { text: 'donge', robes: 'shiro*3 murasaki-light*2 murasaki ao', hitoe: 'ao' },
    ],
  },
  {
    id: 'matsu-gasane',
    kanji: '松重',
    name: 'Matsu-gasane',
    gloss: 'Layered pine',
    season: 'celebrations',
    versions: [
      { text: 'masasuke', robes: 'suou suou-light moegi moegi-light moegi-pale', hitoe: 'kurenai' },
      { text: 'donge', robes: 'murasaki*3 ao*3', hitoe: 'shu' },
    ],
  },
  {
    id: 'kurenai-no-nioi',
    kanji: '紅の匂',
    name: 'Kurenai no nioi',
    gloss: 'Crimson, paler inside',
    season: 'celebrations',
    versions: [
      {
        text: 'masasuke',
        robes: 'kurenai-dark kurenai*2 kurenai-light kurenai-pale',
        hitoe: 'koubai',
      },
      {
        text: 'nyokan',
        robes: 'kurenai*2 kurenai-light*2 kurenai-pale',
        hitoe: 'koubai',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'kurenai-no-usuyou',
    kanji: '紅の薄様',
    name: 'Kurenai no usuyou',
    gloss: 'Crimson fading to white',
    season: 'celebrations',
    versions: [
      { text: 'masasuke', robes: 'kurenai kurenai-light kurenai-pale shiro*2', hitoe: 'shiro' },
      {
        text: 'nyokan',
        robes: 'kurenai*2 shiro*3',
        hitoe: 'shiro',
        when: 'From the Gosechi dances to spring',
      },
      { text: 'donge', robes: 'shu*2 ni koubai-light shiro*2', hitoe: 'shiro' },
    ],
  },
  {
    id: 'koubai-no-nioi',
    kanji: '紅梅の匂',
    name: 'Koubai no nioi',
    gloss: 'Red plum, in shades',
    season: 'celebrations',
    versions: [
      {
        text: 'masasuke',
        robes: 'koubai-pale koubai-light koubai*2 koubai-dark',
        hitoe: 'ao',
        linings: 'suou-pale suou-light suou*2 suou-dark',
      },
      {
        text: 'nyokan',
        robes: 'koubai*2 koubai-light*2 koubai-pale',
        hitoe: 'koubai-dark',
        when: 'From the Gosechi dances to the second month',
      },
      { text: 'donge', robes: 'koubai*2 ni shu*3', hitoe: 'ao' },
    ],
  },
  {
    id: 'moegi-no-nioi',
    kanji: '萌黄の匂',
    name: 'Moegi no nioi',
    gloss: 'Spring green, deeper inside',
    season: 'celebrations',
    versions: [
      { text: 'masasuke', robes: 'moegi-pale moegi-light moegi*2 moegi-dark', hitoe: 'kurenai' },
    ],
  },
  {
    id: 'ki-giku',
    kanji: '黄菊',
    name: 'Ki-giku',
    gloss: 'Yellow chrysanthemum',
    season: 'winter',
    versions: [
      { text: 'masasuke', robes: 'suou suou-light*2 ki-light*2', hitoe: 'ao' },
      {
        text: 'nyokan',
        robes: 'ki*5',
        hitoe: 'kurenai',
        linings: 'ao*5',
        when: 'From the tenth month to the Gosechi dances',
      },
    ],
  },
  {
    id: 'kurenai-momiji',
    kanji: '紅紅葉',
    name: 'Kurenai momiji',
    gloss: 'Crimson maple',
    season: 'winter',
    versions: [
      {
        text: 'masasuke',
        robes: 'kurenai kuchiba-light ki ao-dark ao-light',
        hitoe: 'kurenai',
        linings: 'kurenai ki*2 ao-dark ao-light',
      },
      { text: 'donge', robes: 'shu*2 ni ki ao shu-dark', hitoe: 'shu' },
    ],
  },
  {
    id: 'haji-momiji',
    kanji: '櫨紅葉',
    name: 'Haji momiji',
    gloss: 'Wax tree in autumn',
    season: 'winter',
    versions: [
      { text: 'masasuke', robes: 'ki kuchiba-pale kuchiba-light kurenai suou', hitoe: 'kurenai' },
      {
        text: 'nyokan',
        robes: 'suou*5',
        hitoe: 'kurenai',
        linings: 'ki*5',
        when: 'From the tenth month to the Gosechi dances',
      },
    ],
  },
  {
    id: 'ao-momiji',
    kanji: '青紅葉',
    name: 'Ao momiji',
    gloss: 'Green maple turning',
    season: 'winter',
    versions: [
      {
        text: 'masasuke',
        robes: 'ao ao-light ki kuchiba-light kurenai',
        hitoe: 'suou',
        linings: 'ao ao-light ki*2 kurenai',
      },
    ],
  },
  {
    id: 'kaede-momiji',
    kanji: '楓紅葉',
    name: 'Kaede momiji',
    gloss: 'Maple leaves',
    season: 'winter',
    versions: [
      {
        text: 'masasuke',
        robes: 'ao-light*2 ki kuchiba-light kurenai',
        hitoe: 'suou',
        linings: 'ao-light*2 ki*2 kurenai',
      },
      {
        text: 'nyokan',
        robes: 'suou*5',
        hitoe: 'suou',
        linings: 'ki*5',
        when: 'From the tenth month to the Gosechi dances',
      },
      { text: 'donge', robes: 'ao*3 ki ni*2', hitoe: 'shu' },
    ],
  },
  {
    id: 'mojiri-momiji',
    kanji: '捩り紅葉',
    name: 'Mojiri momiji',
    gloss: 'Twisted maple',
    season: 'winter',
    versions: [
      { text: 'masasuke', robes: 'ao ao-light ki kuchiba-light kurenai', hitoe: 'kurenai' },
    ],
  },
  {
    id: 'murasaki-no-nioi',
    kanji: '紫の匂',
    name: 'Murasaki no nioi',
    gloss: 'Purple, paler inside',
    season: 'spring',
    versions: [
      {
        text: 'masasuke',
        robes: 'murasaki-dark murasaki*2 murasaki-light murasaki-pale',
        hitoe: 'kurenai',
      },
      {
        text: 'nyokan',
        robes: 'murasaki*2 murasaki-light*2 murasaki-pale',
        hitoe: 'kurenai',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'murasaki-no-usuyou',
    kanji: '紫の薄様',
    name: 'Murasaki no usuyou',
    gloss: 'Purple fading to white',
    season: 'spring',
    versions: [
      { text: 'masasuke', robes: 'murasaki murasaki-light murasaki-pale shiro*2', hitoe: 'shiro' },
      {
        text: 'nyokan',
        robes: 'murasaki*2 shiro*3',
        hitoe: 'shiro',
        when: 'From the Gosechi dances to spring',
      },
      { text: 'donge', robes: 'murasaki*2 murasaki-light murasaki-pale shiro*2', hitoe: 'shiro' },
    ],
  },
  {
    id: 'ura-masari-koubai',
    kanji: '裏陪紅梅',
    name: 'Ura masari koubai',
    gloss: 'Red plum, richer lining',
    season: 'spring',
    versions: [{ text: 'masasuke', robes: 'koubai-light*5', hitoe: 'ao', linings: 'koubai*5' }],
  },
  {
    id: 'yamabuki-no-nioi',
    kanji: '山吹の匂',
    name: 'Yamabuki no nioi',
    gloss: 'Kerria, yellow inside',
    season: 'spring',
    versions: [
      {
        text: 'masasuke',
        robes: 'kuchiba kuchiba-light*2 kuchiba-pale ki',
        hitoe: 'ao',
        linings: 'ki*3 ki-light*2',
      },
      { text: 'nyokan', robes: 'yamabuki*2 ki*3', hitoe: 'ao', when: 'Until the third month' },
    ],
  },
  {
    id: 'ura-yamabuki',
    kanji: '裏山吹',
    name: 'Ura yamabuki',
    gloss: 'Kerria, seen from behind',
    season: 'spring',
    versions: [
      { text: 'masasuke', robes: 'ki*5', hitoe: 'ao', linings: 'kuchiba*5' },
      {
        text: 'nyokan',
        robes: 'ki*5',
        hitoe: 'ao',
        linings: 'kurenai*5',
        when: 'Until the third month',
      },
    ],
  },
  {
    id: 'hana-yamabuki',
    kanji: '花山吹',
    name: 'Hana yamabuki',
    gloss: 'Kerria in flower',
    season: 'spring',
    versions: [
      { text: 'masasuke', robes: 'kuchiba-light*5', hitoe: 'ao', linings: 'ki*5' },
      {
        text: 'nyokan',
        robes: 'kuchiba-light*5',
        hitoe: 'kurenai',
        linings: 'ki*5',
        when: 'Until the third month',
      },
    ],
  },
  {
    id: 'ume-gasane',
    kanji: '梅重',
    name: 'Ume-gasane',
    gloss: 'Layered plum',
    season: 'spring',
    versions: [
      {
        text: 'masasuke',
        robes: 'koubai-pale koubai-light koubai kurenai suou-dark',
        hitoe: 'murasaki-dark',
        linings: 'suou-light*2 suou kurenai suou-dark',
      },
      { text: 'donge', robes: 'shiro*2 shu-light shu*2 shu-dark', hitoe: 'ao' },
    ],
  },
  {
    id: 'yuki-no-shita',
    kanji: '雪の下',
    name: 'Yuki no shita',
    gloss: 'Plum under the snow',
    season: 'spring',
    versions: [
      {
        text: 'masasuke',
        robes: 'shiro*2 koubai koubai-light koubai-pale',
        hitoe: 'ao',
        linings: 'shiro*2 suou suou-light suou-pale',
      },
      { text: 'donge', robes: 'shiro*3 shu*3', hitoe: 'ao' },
    ],
  },
  {
    id: 'murasaki-murago',
    kanji: '紫村濃',
    name: 'Murasaki murago',
    gloss: 'Purple and green, shaded',
    season: 'spring',
    versions: [
      {
        text: 'masasuke',
        robes: 'murasaki murasaki-light murasaki-pale ao-dark ao-light',
        hitoe: 'kurenai',
      },
      { text: 'donge', robes: 'fujiiro*4 ao*2', hitoe: 'shu' },
    ],
  },
  {
    id: 'futatsu-iro',
    kanji: '二つ色',
    name: 'Futatsu iro',
    gloss: 'Colours in pairs, six robes',
    season: 'spring',
    versions: [
      {
        text: 'masasuke',
        robes: 'usuiro*2 ki*2 moegi*2',
        hitoe: 'kurenai',
        linings: 'usuiro*2 kurenai*2 moegi*2',
      },
      { text: 'donge', robes: 'murasaki-light*3 ki*2 ao*2', hitoe: 'shu' },
    ],
  },
  {
    id: 'iroiro',
    kanji: '色々',
    name: 'Iroiro',
    gloss: 'Many colours',
    season: 'spring',
    versions: [
      {
        text: 'masasuke',
        robes: 'usuiro moegi koubai ki suou',
        hitoe: 'kurenai',
        linings: 'usuiro moegi suou kurenai suou-dark',
      },
      {
        text: 'nyokan',
        robes: 'usuiro koubai moegi suou yamabuki',
        hitoe: 'kurenai',
        when: 'From the Gosechi dances to spring',
      },
      { text: 'donge', robes: 'murasaki-light*3 shu ao ki shu', hitoe: 'shu' },
    ],
  },
  {
    id: 'shoubu',
    kanji: '菖蒲',
    name: 'Shoubu',
    gloss: 'Sweet flag',
    season: 'summer',
    versions: [
      {
        text: 'masasuke',
        robes: 'ao ao-light shiro koubai koubai-light',
        hitoe: 'shiro',
        linings: 'ao ao-light shiro suou suou-light',
      },
      { text: 'nyokan', robes: 'ao*5', linings: 'koubai*5', when: 'In the fifth month' },
    ],
  },
  {
    id: 'waka-shoubu',
    kanji: '若菖蒲',
    name: 'Waka shoubu',
    gloss: 'Young sweet flag',
    season: 'summer',
    versions: [
      {
        text: 'masasuke',
        robes: 'ao ao-light*2 shiro*2',
        hitoe: 'shiro',
        linings: 'shiro*2 koubai koubai-light koubai-pale',
      },
    ],
  },
  {
    id: 'fuji',
    kanji: '藤',
    name: 'Fuji',
    gloss: 'Wisteria',
    season: 'summer',
    versions: [
      {
        text: 'masasuke',
        robes: 'murasaki-light*2 murasaki-pale shiro*2',
        hitoe: 'shiro',
        linings: 'murasaki-light*2 murasaki-pale ao ao-light',
      },
      {
        text: 'nyokan',
        robes: 'murasaki-light*5',
        hitoe: 'kurenai',
        linings: 'ao*5',
        when: 'In the third and fourth months',
      },
      { text: 'donge', robes: 'murasaki murasaki-light*2 shiro*2', hitoe: 'shu' },
    ],
  },
  {
    id: 'tsutsuji',
    kanji: '躑躅',
    name: 'Tsutsuji',
    gloss: 'Azalea',
    season: 'summer',
    versions: [
      { text: 'masasuke', robes: 'kurenai kurenai-light kurenai-pale ao ao-light', hitoe: 'shiro' },
      { text: 'donge', robes: 'shu*3 koubai ao*2', hitoe: 'shiro' },
    ],
  },
  {
    id: 'hana-tachibana',
    kanji: '花橘',
    name: 'Hana tachibana',
    gloss: 'Tachibana orange blossom',
    season: 'summer',
    versions: [
      {
        text: 'masasuke',
        robes: 'kuchiba-light kuchiba-pale shiro ao ao-light',
        hitoe: 'shiro',
        linings: 'ki ki-light shiro ao ao-light',
      },
      {
        text: 'nyokan',
        robes: 'kuchiba*5',
        linings: 'ao*5',
        when: 'In the fifth month',
        note: 'The outer colour is hard to read in the manuscript: dead leaf is a guess.',
      },
      { text: 'donge', robes: 'shu*3 shiro ao*2', hitoe: 'shiro' },
    ],
  },
  {
    id: 'nadeshiko',
    kanji: '撫子',
    name: 'Nadeshiko',
    gloss: 'Wild pink',
    season: 'summer',
    versions: [
      {
        text: 'masasuke',
        robes: 'suou suou-light*2 shiro*2',
        hitoe: 'shiro',
        linings: 'suou kurenai koubai ao ao-light',
      },
      {
        text: 'nyokan',
        robes: 'koubai*5',
        linings: 'ao*5',
        when: 'From the fifth month to the sixth',
      },
    ],
  },
  {
    id: 'mochi-tsutsuji',
    kanji: '餅躑躅',
    name: 'Mochi tsutsuji',
    gloss: 'Mochi azalea',
    season: 'summer',
    versions: [{ text: 'masasuke', robes: 'suou suou-light*2 ao ao-light', hitoe: 'shiro' }],
  },
  {
    id: 'kakitsubata',
    kanji: '杜若',
    name: 'Kakitsubata',
    gloss: 'Rabbit-ear iris',
    season: 'summer',
    versions: [
      { text: 'masasuke', robes: 'murasaki-light usuiro*2 ao ao-light', hitoe: 'kurenai' },
    ],
  },
  {
    id: 'susuki',
    kanji: '薄',
    name: 'Susuki',
    gloss: 'Pampas grass',
    season: 'summer',
    versions: [{ text: 'masasuke', robes: 'suou suou-light*2 ao ao-light', hitoe: 'shiro' }],
  },
  {
    id: 'ominaeshi',
    kanji: '女郎花',
    name: 'Ominaeshi',
    gloss: 'Golden lace',
    season: 'summer',
    versions: [
      { text: 'masasuke', robes: 'ominaeshi*5', hitoe: 'kurenai', linings: 'ao*5' },
      {
        text: 'nyokan',
        robes: 'ominaeshi*5',
        linings: 'ao*5',
        when: 'From the Gion festival through autumn',
      },
    ],
  },
  {
    id: 'mina-kurenai',
    kanji: '皆紅',
    name: 'Mina kurenai',
    gloss: 'All crimson',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'kurenai*5',
        hitoe: 'kurenai',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'ume',
    kanji: '梅',
    name: 'Ume',
    gloss: 'Plum blossom',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'shiro*5',
        hitoe: 'suou',
        linings: 'suou*5',
        when: 'From the Gosechi dances to the second month',
      },
    ],
  },
  {
    id: 'tsubomi-koubai',
    kanji: 'つぼみ紅梅',
    name: 'Tsubomi koubai',
    gloss: 'Red plum in bud',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'koubai*5',
        hitoe: 'ao',
        linings: 'suou*5',
        when: 'From the Gosechi dances to the second month',
      },
    ],
  },
  {
    id: 'yanagi',
    kanji: '柳',
    name: 'Yanagi',
    gloss: 'Willow',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'shiro*5',
        hitoe: 'kurenai',
        linings: 'ao*5',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'sakura-gasane',
    kanji: '桜重',
    name: 'Sakura-gasane',
    gloss: 'Layered cherry',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'shiro*5',
        hitoe: 'kurenai',
        linings: 'akabana*5',
        when: 'Until the third month',
      },
    ],
  },
  {
    id: 'sakura-moegi',
    kanji: '桜萌黄',
    name: 'Sakura moegi',
    gloss: 'Cherry among new leaves',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'moegi*5',
        hitoe: 'kurenai',
        linings: 'akabana*5',
        when: 'Until the third month',
      },
    ],
  },
  {
    id: 'ebizome',
    kanji: '葡萄染',
    name: 'Ebizome',
    gloss: 'Wild grape',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'suou*5',
        hitoe: 'kurenai',
        linings: 'hanada*5',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'kurenai-tsutsuji',
    kanji: '紅躑躅',
    name: 'Kurenai tsutsuji',
    gloss: 'Crimson azalea',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'suou*5',
        hitoe: 'ao',
        linings: 'kurenai-light*5',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'ue-shiroki',
    kanji: '上白き',
    name: 'Ue shiroki',
    gloss: 'White over three pairs',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'shiro kurenai kurenai-light ao ao-light usuiro murasaki-pale',
        hitoe: 'kurenai',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'shiro-usuyou',
    kanji: '白薄様',
    name: 'Shiro usuyou',
    gloss: 'White on white',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'shiro*5',
        hitoe: 'shiro',
        when: 'From the Gosechi dances to spring',
      },
    ],
  },
  {
    id: 'kaba-zakura',
    kanji: '樺桜',
    name: 'Kaba-zakura',
    gloss: 'Birch cherry',
    season: 'spring',
    versions: [
      {
        text: 'nyokan',
        robes: 'suou*5',
        hitoe: 'moegi',
        linings: 'akabana*5',
        when: 'Until the third month',
      },
      { text: 'donge', robes: 'murasaki*6', hitoe: 'shu', linings: 'shiro*6' },
    ],
  },
  {
    id: 'unohana',
    kanji: '卯の花',
    name: 'Unohana',
    gloss: 'Deutzia',
    season: 'summer',
    versions: [
      {
        text: 'nyokan',
        robes: 'shiro*5',
        hitoe: 'shiro',
        linings: 'ao*5',
        when: 'From the start of summer',
      },
    ],
  },
  {
    id: 'suou-hitoe',
    kanji: '蘇芳単重',
    name: 'Suou hitoe-gasane',
    gloss: 'Sappanwood red, unlined',
    season: 'autumn',
    versions: [{ text: 'nyokan', robes: 'suou*5', when: 'From the fifth month to autumn' }],
  },
  {
    id: 'hagi',
    kanji: '萩',
    name: 'Hagi',
    gloss: 'Bush clover',
    season: 'autumn',
    versions: [
      {
        text: 'nyokan',
        robes: 'suou*5',
        linings: 'ao*5',
        when: 'From the Gion festival through autumn',
      },
    ],
  },
  {
    id: 'usu-koubai',
    kanji: '薄紅梅単重',
    name: 'Usu koubai hitoe-gasane',
    gloss: 'Pale red plum, unlined',
    season: 'autumn',
    versions: [{ text: 'nyokan', robes: 'koubai-light*5', when: 'From the fifth month to autumn' }],
  },
  {
    id: 'kurenai-hitoe',
    kanji: '紅単重',
    name: 'Kurenai hitoe-gasane',
    gloss: 'Crimson, unlined',
    season: 'autumn',
    versions: [{ text: 'nyokan', robes: 'kurenai*5', when: 'From the fifth month to autumn' }],
  },
  {
    id: 'futaai',
    kanji: '二藍単重',
    name: 'Futaai hitoe-gasane',
    gloss: 'Indigo over safflower, unlined',
    season: 'autumn',
    versions: [{ text: 'nyokan', robes: 'futaai*5', when: 'From the fifth month to autumn' }],
  },
  {
    id: 'ebizome-hitoe',
    kanji: '葡萄染単重',
    name: 'Ebizome hitoe-gasane',
    gloss: 'Wild grape, unlined',
    season: 'autumn',
    versions: [{ text: 'nyokan', robes: 'ebizome*5', when: 'From the fifth month to autumn' }],
  },
  {
    id: 'shiroki-hitoe',
    kanji: '白単重',
    name: 'Shiroki hitoe-gasane',
    gloss: 'White, unlined',
    season: 'autumn',
    versions: [{ text: 'nyokan', robes: 'shiro*5', when: 'From the fifth month to autumn' }],
  },
  {
    id: 'kiku-no-onzo',
    kanji: '菊の御衣',
    name: 'Kiku no onzo',
    gloss: 'Chrysanthemum robes',
    season: 'winter',
    versions: [
      {
        text: 'nyokan',
        robes: 'suou-dark suou*2 suou-light suou-pale shiro*3',
        hitoe: 'ao',
        when: 'From the tenth month to the Gosechi dances',
      },
    ],
  },
  {
    id: 'momiji-yatsu',
    kanji: '紅葉重',
    name: 'Momiji-gasane',
    gloss: 'Eight layers of maple',
    season: 'winter',
    versions: [
      {
        text: 'nyokan',
        robes: 'ki*3 yamabuki-light yamabuki kurenai-light kurenai suou',
        hitoe: 'kurenai',
        when: 'From the tenth month to the Gosechi dances',
      },
    ],
  },
  {
    id: 'shiragiku',
    kanji: '白菊',
    name: 'Shiragiku',
    gloss: 'White chrysanthemum',
    season: 'winter',
    versions: [
      {
        text: 'nyokan',
        robes: 'shiro*5',
        hitoe: 'kurenai',
        linings: 'suou*5',
        when: 'From the tenth month to the Gosechi dances',
      },
    ],
  },
  {
    id: 'utsuroi-giku',
    kanji: '移菊',
    name: 'Utsuroi-giku',
    gloss: 'Fading chrysanthemum',
    season: 'winter',
    versions: [
      {
        text: 'nyokan',
        robes: 'murasaki*5',
        hitoe: 'kurenai',
        linings: 'ao*5',
        when: 'From the tenth month to the Gosechi dances',
      },
      { text: 'donge', robes: 'murasaki*2 murasaki-light*2 murasaki-pale*3', hitoe: 'ao' },
    ],
  },
  {
    id: 'ki-momiji',
    kanji: '黄紅葉',
    name: 'Ki momiji',
    gloss: 'Yellow maple',
    season: 'winter',
    versions: [
      {
        text: 'nyokan',
        robes: 'ki*5',
        hitoe: 'kurenai',
        linings: 'suou*5',
        when: 'From the tenth month to the Gosechi dances',
      },
    ],
  },
  {
    id: 'yamabuki',
    kanji: '山吹',
    name: 'Yamabuki',
    gloss: 'Kerria',
    season: 'spring',
    versions: [
      { text: 'donge', robes: 'ni*2 koubai-light ni ki*2', hitoe: 'ao', near: 'yamabuki-no-nioi' },
    ],
  },
  {
    id: 'usuginu-shoubu',
    kanji: '薄衣菖蒲',
    name: 'Usuginu shoubu',
    gloss: 'Sweet flag in thin silk',
    season: 'summer',
    versions: [{ text: 'donge', robes: 'ao*3 shiro shu koubai', hitoe: 'shiro', near: 'shoubu' }],
  },
  {
    id: 'kihaji-momiji',
    kanji: '黄櫨紅葉',
    name: 'Kihaji momiji',
    gloss: 'Wax tree turning yellow',
    season: 'winter',
    versions: [{ text: 'donge', robes: 'ki*3 ni*3', hitoe: 'shu', near: 'haji-momiji' }],
  },
  {
    id: 'yanagi-zakura',
    kanji: '柳桜',
    name: 'Yanagi-zakura',
    gloss: 'Willow and cherry',
    season: 'unknown',
    versions: [{ text: 'donge', robes: 'shiro*6', hitoe: 'shu' }],
  },
  {
    id: 'matsu-zakura',
    kanji: '松桜',
    name: 'Matsu-zakura',
    gloss: 'Pine and cherry',
    season: 'unknown',
    versions: [{ text: 'donge', robes: 'ao*3 urumi shiro urumi', hitoe: 'shu' }],
  },
  {
    id: 'sakura-tsutsuji',
    kanji: '桜躑躅',
    name: 'Sakura tsutsuji',
    gloss: 'Cherry and azalea',
    season: 'unknown',
    versions: [{ text: 'donge', robes: 'murasaki murasaki-light*2 shiro*2 ao*2', hitoe: 'shu' }],
  },
  {
    id: 'rindou',
    kanji: '竜胆',
    name: 'Rindou',
    gloss: 'Gentian',
    season: 'unknown',
    versions: [{ text: 'donge', robes: 'murasaki*2 murasaki-light*2 ao*2', hitoe: 'shu' }],
  },
  {
    id: 'chiri-momiji',
    kanji: '散り紅葉',
    name: 'Chiri momiji',
    gloss: 'Falling maple leaves',
    season: 'unknown',
    versions: [{ text: 'donge', robes: 'ao*3 ki shu*2', hitoe: 'shu' }],
  },
  {
    id: 'ura-giku',
    kanji: '裏菊',
    name: 'Ura-giku',
    gloss: 'Chrysanthemum, seen from behind',
    season: 'unknown',
    versions: [{ text: 'donge', robes: 'shiro*3 ki ao*2', hitoe: 'shu' }],
  },
]

/** A layering, as one of the texts gives it. */
export type LayeringRef = { id: string; text: TextId }

type Dyed = { color: Color; name: string }

export type Robe = Dyed & { lining: Dyed | null; unlined: boolean }

const dyed = (key: string): Dyed => {
  const [name, hepburn] = dyes[key as keyof typeof dyes]

  return { color: findColorByHepburn(hepburn)!, name }
}

const dyedList = (list: string): Dyed[] =>
  list.split(' ').flatMap((item) => {
    const [key, times = '1'] = item.split('*')

    return Array.from({ length: Number(times) }, () => dyed(key!))
  })

const byId = new Map(historicalLayerings.map((layering) => [layering.id, layering]))

export const findLayering = (id: string) => byId.get(id)

/** The version of a text, or the oldest one when that text does not have the layering. */
export const versionOf = ({ versions }: HistoricalLayering, text?: string): Version =>
  versions.find((version) => version.text === text) ?? versions[0]!

/** The robes of a version, outer one first. */
export const robesOf = ({ hitoe, linings, robes }: Version): Robe[] => {
  const linedWith = linings ? dyedList(linings) : []

  return [
    ...dyedList(robes).map((robe, index) => {
      const lining = linedWith[index]

      return {
        ...robe,
        lining: lining && lining.name !== robe.name ? lining : null,
        unlined: false,
      }
    }),
    ...(hitoe ? [{ ...dyed(hitoe), lining: null, unlined: true }] : []),
  ]
}

/**
 * How the text calls the colour of a robe, unless this site's colour already says it, or the
 * layer has been given another colour.
 */
export const nameInText = ({ color, name }: Robe, worn: Color) =>
  color.hepburn === worn.hepburn &&
  !color.kanji.split('・').some((part) => [part, part.replace('色', '')].includes(name))
    ? `for ${name}`
    : null

/** When to wear a version, as far as its text tells. */
export const whenOf = (layering: HistoricalLayering, version: Version) => {
  if (version.when) {
    return `${version.when}.`
  }

  const { label } = seasons.find(({ id }) => id === layering.season)!

  if (version.text !== 'donge') {
    return `${label}.`
  }

  const near = version.near && findLayering(version.near)

  if (near) {
    return `This text gives no season. Placed with ${near.kanji}, a close name.`
  }

  const oldest = layering.versions[0]!

  return oldest !== version
    ? `This text gives no season. The older text does: ${(oldest.when ?? label).replace(/^./, (first) => first.toLowerCase())}.`
    : 'This text gives no season, and no older text has this name.'
}

/** What to know about how a version is drawn. */
export const caveatOf = (version: Version) => {
  // Five identical robes stand for the single one that the text of 1481 describes.
  const isRepeated = version.text === 'nyokan' && /^\S+\*5$/.test(version.robes)

  return [
    version.note,
    isRepeated &&
      'The text describes a single robe. Five are drawn, the number that it calls usual.',
    'The text names colours, not shades: each one is matched with a colour of this site.',
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * The season in progress. The court followed a lunar calendar, a month or so behind the Gregorian
 * one: the limits are rough.
 */
export const seasonAt = (date: Date): SeasonId => {
  const day = (date.getMonth() + 1) * 100 + date.getDate()

  if (day >= 1215 || day < 501) {
    return 'spring'
  }

  if (day < 615) {
    return 'summer'
  }

  return day < 1101 ? 'autumn' : 'winter'
}

/** The seasons from the current one on, then what does not depend on the time of the year. */
export const seasonsFrom = (current: SeasonId) => {
  const cycle = seasons.slice(0, 4)
  const start = Math.max(
    0,
    cycle.findIndex(({ id }) => id === current),
  )

  return [...cycle.slice(start), ...cycle.slice(0, start), ...seasons.slice(4)]
}
