import type { Brief, Item, Profile } from '../vault/store.ts'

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
  if (!brief) return 'No Daily Brief exists yet today.'
  const directions = brief.directions.length
    ? brief.directions
        .map((d, i) => `${i + 1}. [${d.id}] ${d.title} — ${d.line}${d.picked ? ' (chosen)' : ''}`)
        .join('\n')
    : '(no directions on screen yet)'
  const outfits = brief.outfits.length
    ? brief.outfits
        .map(
          (o, i) =>
            `${i + 1}. [${o.id}] ${o.title} — items: ${o.items.join(', ')}${brief.chosenOutfitId === o.id ? ' (wearing today)' : ''}`,
        )
        .join('\n')
    : '(no outfits on screen yet)'
  return `Today: ${brief.date}\nThe person's note about today: ${brief.context || '(none)'}\nDirections on screen:\n${directions}\n\nOutfits on screen:\n${outfits}`
}
