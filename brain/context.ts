import type { Brief, Direction, Item, Profile } from '../vault/store.ts'

export function closetLabelList(items: Item[]): string {
  if (!items.length) return '(The closet is empty.)'
  return items
    .map((i) => `- id: ${i.id} · ${i.label} · ${i.category} · ${i.colorName}`)
    .join('\n')
}

export function closetVividList(items: Item[]): string {
  if (!items.length) return '(The closet is empty.)'
  return items
    .map(
      (i) =>
        `- id: ${i.id} | ${i.label} | ${i.category} | ${i.colorName} (${i.color})\n  Fit: ${i.spec.fit}\n  Fabric: ${i.spec.fabric}\n  Color: ${i.spec.color}\n  Vibe/condition: ${i.spec.vibe}`,
    )
    .join('\n')
}

export function profileBlock(profile: Profile, tasteNote: string): string {
  const build = profile.build.trim() || '(empty)'
  const contexts = profile.contexts.filter(Boolean).join('; ') || '(empty)'
  const antiGoals = profile.antiGoals.filter(Boolean).join('; ') || '(empty)'
  const note = tasteNote.trim() || '(empty)'
  return `Profile:\n- Build: ${build}\n- Where clothes go: ${contexts}\n- Never make them look like: ${antiGoals}\n\nTaste Note:\n${note}`
}

export function briefBlock(brief: Brief | null): string {
  if (!brief) return 'No Daily Brief has been built yet today.'
  const directions = brief.directions
    .map((d, i) => `${i + 1}. [${d.id}] ${d.title} — ${d.line}`)
    .join('\n')
  const outfits = brief.outfits.length
    ? brief.outfits
        .map(
          (o, i) =>
            `${i + 1}. [${o.id}] ${o.title}\n   Items: ${o.items.join(', ')}\n   Note: ${o.note}`,
        )
        .join('\n')
    : '(No outfits built yet.)'
  return `Today: ${brief.date}\nThe person's typed context: ${brief.context || '(none)'}\nGreeting: ${brief.greeting}\nDirections:\n${directions || '(none)'}\n\nCurrent outfits:\n${outfits}`
}

export function directionsList(directions: Direction[]): string {
  return directions.map((d) => `- ${d.title}: ${d.line}`).join('\n')
}
