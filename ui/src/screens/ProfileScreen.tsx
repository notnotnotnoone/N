import { useStore } from '../lib/store'
import { Contour } from '../components/Contour'

/** Parked until Spike 2: shows real (empty) vault fields, never demo data. */
export function ProfileScreen() {
  const { profile } = useStore()
  return (
    <div className="mx-auto grid max-w-[1360px] gap-4 px-8 pb-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      <section className="flex h-[calc(100vh-96px)] min-h-[520px] flex-col px-10 py-10">
        <div className="mx-auto flex max-w-[560px] flex-col gap-5">
          <h1 className="voice text-[34px] leading-tight">Your profile is still a blank page.</h1>
          <Contour lines={3} seed={2} className="!w-[220px]" />
          <p className="voice text-[18px] leading-[1.45] text-pretty text-ink-primary/80">
            Conversational onboarding — build, where your clothes actually go, and what you never want to look like — turns on in Spike 2. For now Narvis works from your real Closet and whatever you type each morning.
          </p>
        </div>
      </section>

      <aside className="flex h-[calc(100vh-96px)] min-h-[520px] flex-col overflow-y-auto px-4 pt-7">
        <h2 className="voice text-[24px]">Profile</h2>
        <p className="label mt-6">Build</p>
        <p className="voice mt-1.5 min-h-[24px] text-[17px] leading-snug">{profile.build || '—'}</p>
        <List title="Where the clothes go" values={profile.contexts} />
        <List title="Never make me look like" values={profile.antiGoals} />
        <p className="label mt-7">Reference photo</p>
        <div className="mt-2 grid min-h-[190px] flex-1 place-items-center rounded-[3px] border border-dashed border-hairline-strong px-6 text-center text-[12px] text-ink-muted">
          One full-body shot arrives in Spike 3.
        </div>
      </aside>
    </div>
  )
}

function List({ title, values }: { title: string; values: string[] }) {
  return (
    <div className="mt-7">
      <p className="label">{title}</p>
      {values.filter(Boolean).length === 0 ? (
        <p className="mt-1.5 text-[13px] text-ink-muted">—</p>
      ) : (
        <ul className="mt-2">
          {values.filter(Boolean).map((value, i) => (
            <li key={i} className="relative pt-1.5 pb-3.5">
              <Contour seed={i} className="pointer-events-none absolute inset-x-0 bottom-0" />
              <p className="voice text-[15.5px] leading-snug">{value}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
