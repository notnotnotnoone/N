/**
 * Canned lines for the V0 sandbox. These are screen filler, not prompts:
 * nothing here is ever sent to a model, and the voice is the creator's to rewrite.
 */
import { CLOSET, type Category, type Item } from './closet'

export const WEATHER = '4° · rain after two'

export const GREETING = 'Good morning. Four degrees, and it will rain after two. I have five ideas, none of which involve the white runners.'

export const CONTEXT_PHRASE = 'Raining, walking a lot, the black cargos are dirty, and I don’t want to look like I tried.'

export const CHAT_PHRASE = 'I like number two but swap the jacket.'

export interface Outfit {
  id: string
  title: string
  line: string
  items: string[]
  note: string
  roast: string
}

const outfit = (id: string, title: string, line: string, items: string[], note: string, roast: string): Outfit => ({
  id,
  title,
  line,
  items,
  note,
  roast,
})

export const PLAN_A: Outfit[] = [
  outfit(
    'navy-cream',
    'Navy over cream',
    'Workwear, without pretending you have a job on a dock.',
    ['tee-cream', 'chore-navy', 'jeans-wash', 'skate-black'],
    'Navy and indigo are close enough to agree and far enough apart not to look like a uniform. The cream stops it going heavy. The tired shoes help here.',
    'It is very safe. You could wear this to meet a landlord or to avoid one.',
  ),
  outfit(
    'library',
    'Charcoal, library',
    'The smart one, kept from looking like an interview.',
    ['oxford-blue', 'coat-charcoal', 'pleat-brown', 'derby-brown'],
    'Brown under charcoal is your one smart pair doing its job. Leave the oxford creased; pressed, the whole thing turns into an internship.',
    'You look like you are about to return a book nineteen months late and argue the fine.',
  ),
  outfit(
    'oat-olive',
    'Olive, once',
    'One olive piece. Not two. Never two.',
    ['crew-oat', 'fatigue-olive', 'skate-black'],
    'The oatmeal gives the olive somewhere to rest. The bomber stays home: olive on olive would make you a hedge.',
    'A man made entirely of porridge and moss. A pleasant one.',
  ),
  outfit(
    'two-blacks',
    'Two blacks',
    'Dark, loose, and deliberately unmatched.',
    ['hoodie-black', 'bomber-olive', 'cargo-black', 'skate-black'],
    'Your blacks don’t match: the hoodie is brown, the cargos are blue. Put olive between them and nobody checks.',
    'This is what you wear to say you are not doing anything today, loudly.',
  ),
  outfit(
    'green-leash',
    'Green, on a leash',
    'The loud hoodie, supervised.',
    ['hoodie-green', 'chore-navy', 'jeans-wash', 'derby-brown'],
    'The green is louder than you think. Navy over it and denim under it, and it behaves.',
    'The hoodie is still the first thing anyone sees. You knew that when you bought it.',
  ),
]

export const PLAN_RAIN: Outfit[] = [
  outfit(
    'drizzle',
    'Drizzle nylon',
    'Sheds water, asks nothing of you.',
    ['tee-cream', 'bomber-olive', 'jeans-wash', 'derby-brown'],
    'The nylon takes the rain, the denim takes the walking, and leather beats canvas in a puddle. Nothing here looks chosen, which is the point.',
    'Competent. Forgettable. You asked for that, to be fair.',
  ),
  outfit(
    'long-shelter',
    'Long shelter',
    'The overcoat earns its keep.',
    ['crew-oat', 'coat-charcoal', 'pleat-brown', 'derby-brown'],
    'Knee length keeps your thighs dry on a long walk. Oatmeal at the neck stops the charcoal swallowing you.',
    'Dressed for a funeral that was moved outdoors.',
  ),
  outfit(
    'soft-dark',
    'Soft dark',
    'The black hoodie, minus the cargos.',
    ['hoodie-black', 'chore-navy', 'fatigue-olive', 'skate-black'],
    'Wide olive trousers do what the cargos did, without the pockets. Keep the hood under the collar.',
    'Three layers of “don’t talk to me”. Effective.',
  ),
  outfit(
    'oxford-dry',
    'Collar, dry feet',
    'Slightly better than you needed to be.',
    ['oxford-blue', 'chore-navy', 'fatigue-olive', 'derby-brown'],
    'Pale blue lifts navy without a fight, and the derbies keep the water out.',
    'You look employed. Brace yourself for questions.',
  ),
  outfit(
    'green-rain',
    'Green under wool',
    'Colour, mostly hidden until you’re inside.',
    ['hoodie-green', 'coat-charcoal', 'jeans-wash', 'derby-brown'],
    'Under charcoal the green reads as a lining, not an announcement. That is as quiet as it gets.',
    'A traffic light in a sensible coat.',
  ),
]

export interface Direction {
  id: string
  title: string
  line: string
  /** The outfit this direction turns into. */
  outfit: string
}

export const directionsFor = (plan: Outfit[]): Direction[] =>
  plan.map((o) => ({ id: o.id, title: o.title, line: o.line, outfit: o.id }))

export const ALL_OUTFITS = [...PLAN_A, ...PLAN_RAIN]

/* ---------------------------------------------------------------- Freeform Cat */

export type CatAction =
  | { type: 'swap'; index: number; from: string; to: string }
  | { type: 'tryOn'; index: number }
  | { type: 'note'; line: string }

export interface CatReply {
  text: string
  action?: CatAction
}

const SWAPS: { words: RegExp; category: Category }[] = [
  { words: /jacket|coat|bomber|outer/i, category: 'Outerwear' },
  { words: /shoe|sneaker|derb|runner|boot/i, category: 'Shoes' },
  { words: /trouser|pant|jean|cargo|bottom/i, category: 'Bottoms' },
  { words: /top|shirt|hoodie|tee|sweater|crew/i, category: 'Tops' },
]

const NUMBER_WORDS = ['one', 'two', 'three', 'four', 'five']

function outfitNumber(text: string) {
  const digit = text.match(/#\s*0?(\d+)/)?.[1] ?? text.match(/\b0?([1-9])\b/)?.[1]
  if (digit) return Number(digit) - 1
  const word = NUMBER_WORDS.findIndex((w) => new RegExp(`number ${w}\\b`, 'i').test(text))
  return word >= 0 ? word : undefined
}

/** Keyword theatre standing in for the model. `looks` is what's on screen now. */
export function catReply(text: string, looks: { outfit: Outfit; items: Item[] }[], closet: Item[] = CLOSET): CatReply {
  const n = outfitNumber(text)
  const look = n === undefined ? undefined : looks[n]
  const which = n === undefined ? '' : `#${n + 1}`

  if (/green hoodie|goes with everything/i.test(text)) {
    return { text: 'No. It goes with denim and grey. It fights your brown trousers and both olive pieces.' }
  }
  if (/\b(never|hate|don't like|don’t like|stop)\b/i.test(text)) {
    const line = text.replace(/^\s*(i\s+)?/i, '').replace(/[.!]*$/, '')
    return {
      text: 'Noted in your Taste Note. Delete it if you were only annoyed.',
      action: { type: 'note', line: `Said in chat: “${line}.”` },
    }
  }
  if (/swap|change|replace|instead/i.test(text)) {
    if (!look) return { text: 'Which one? Give me a number.' }
    const wanted = SWAPS.find((s) => s.words.test(text))
    if (!wanted) return { text: `Swap what in ${which}? Jacket, top, trousers or shoes.` }
    const current = look.items.find((i) => i.category === wanted.category)
    if (!current) return { text: `${which} has no ${wanted.category.toLowerCase()} to swap. It was better that way.` }
    const pool = closet.filter((i) => i.category === wanted.category && i.id !== 'runner-white')
    const next = pool[(pool.findIndex((i) => i.id === current.id) + 1) % pool.length]
    return {
      text: `Done. ${next.label} instead of the ${current.label.toLowerCase()} in ${which}. ${
        next.category === 'Shoes' ? 'Watch the puddles.' : 'Look at it before you thank me.'
      }`,
      action: { type: 'swap', index: n!, from: current.id, to: next.id },
    }
  }
  if (/try|on me|wear/i.test(text)) {
    if (!look) return { text: 'Which one? Give me a number.' }
    return { text: `${which}, on you. Judge the colour and the shape, not the face.`, action: { type: 'tryOn', index: n! } }
  }
  if (/roast/i.test(text)) return { text: look ? look.outfit.roast : 'Gladly. Which number?' }
  if (/why/i.test(text)) return { text: look ? look.outfit.note : 'Why what? Give me a number.' }
  if (/runner|white sneaker/i.test(text)) {
    return { text: 'The white runners break the silhouette: too bright and chunky for how soft the rest of you is. Wear the black pair.' }
  }
  return { text: 'I can swap a piece, put an outfit on you, defend one, attack one, or take a note. Which?' }
}

export const CAT_CHIPS = ['Swap the jacket in #2', 'Roast #4', 'Why does #3 work?', 'The green hoodie goes with everything']

/* ------------------------------------------------------ Diagnostic interview */

export interface Turn {
  text: string
  chips: string[]
}

/** Three short questions, then a proposed Taste Note line. */
export function interview(score: number, title: string, answers: string[]): Turn | { rule: string | null; text: string } {
  const liked = score > 0
  if (answers.length === 0) {
    return liked
      ? { text: `+${score} for “${title}”. What did it: the colour, the shape, or how little you had to think?`, chips: ['The colour', 'The shape', 'No effort'] }
      : { text: `${score} for “${title}”. What lost you: the colour, the shape, or where you’d have to wear it?`, chips: ['The colour', 'The shape', 'The occasion'] }
  }
  if (answers.length === 1) {
    return { text: 'About these pieces in particular, or that kind of thing generally? Be precise; I’m writing it down.', chips: ['Just these pieces', 'Generally'] }
  }
  const about = answers[0].replace(/^The /, '').toLowerCase()
  const general = /general/i.test(answers[1])
  const verdict = liked ? 'Likes' : 'Wary of'
  const rule =
    about === 'no effort'
      ? `Outfits that need no thought land well, like “${title}”.`
      : general
        ? `${verdict} that kind of ${about}; “${title}” is the example.`
        : `${verdict} the ${about} in “${title}”, not everywhere.`
  if (answers.length === 2) {
    return { text: `Here is what I’d keep: “${rule}” Say no if I’ve overreached.`, chips: ['Keep it', 'No, forget it'] }
  }
  const keep = /keep|yes|sure|fine/i.test(answers[2])
  return { rule: keep ? rule : null, text: keep ? 'Kept. It’s in your Taste Note.' : 'Forgotten. One rating is not a personality.' }
}

/* ------------------------------------------------------------ This is wrong */

export interface Dispute {
  /** Narvis pushes back first. */
  pushback: string
  /** Then concedes, and this is what changes. */
  concede: string
}

export function disputeFor(item: Item, claim: string): Dispute {
  if (/colou?r|navy|black|blue|green|brown|grey|gray|olive|cream|white/i.test(claim)) {
    return {
      pushback: `I have it as ${item.colorName.toLowerCase()}, from the daylight shot. Bedroom light lies. What are you seeing it next to?`,
      concede: 'You’ve seen it outdoors and I haven’t. Corrected to your reading.',
    }
  }
  return {
    pushback: 'I described what the photo shows. You’ve worn it, though. What did I get wrong, specifically?',
    concede: 'Fair. Your shoulders outrank my photograph. Corrected.',
  }
}
