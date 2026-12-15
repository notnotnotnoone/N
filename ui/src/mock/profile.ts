export interface Profile {
  build: string
  contexts: string[]
  antiGoals: string[]
}

export const PROFILE: Profile = {
  build: 'Average height, slim through the hips, broad-ish shoulders',
  contexts: ['Walking around town', 'Lectures and the library', 'Cold mornings'],
  antiGoals: ['Finance bro', 'Skinny jeans', 'Two hours in front of a mirror'],
}

export const TASTE_NOTE: string[] = [
  'Quiet colours. One warm piece at most.',
  'Relaxed on top, straight below. Nothing clings.',
  'Looks worn, not styled.',
  'White sneakers read too loud for you.',
]

/** Onboarding, in order. `field` says which part of the Profile Card an answer lands in. */
export interface Question {
  ask: string
  field: keyof Profile
  chips: string[]
}

export const QUESTIONS: Question[] = [
  {
    ask: 'Before I dress you, I need to know what I’m dressing. Height, build, anything that never fits right?',
    field: 'build',
    chips: ['Tall and narrow', 'Average, broad shoulders', 'Short, solid build'],
  },
  {
    ask: 'Where do these clothes actually go? Real places. Not the gallery opening you’re imagining.',
    field: 'contexts',
    chips: ['Work, mostly indoors', 'Walking a lot', 'Weekends and errands'],
  },
  {
    ask: 'Last one, and the useful one. What would make you turn around and change?',
    field: 'antiGoals',
    chips: ['Looking like I tried too hard', 'Big logos', 'Anything tight'],
  },
]

export const CLOSING = 'That’s enough to work with. Correct me whenever I’m wrong; the card on the right is yours, not mine.'
