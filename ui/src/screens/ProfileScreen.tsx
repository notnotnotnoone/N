import type { ReactNode } from 'react'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'
import { Paper } from '../components/Paper'
import { Rings } from '../components/Rings'
import { HillLine } from '../components/Shelf'

/** Parked until Spike 2: shows real (empty) vault fields, never demo data. */
export function ProfileScreen() {
  const { profile } = useStore()
  return (
    <>
      <div className="mx-auto max-w-[1360px] px-4 pt-[clamp(20px,5svh,64px)] pb-[clamp(110px,15svh,190px)] sm:px-8">
        <h1 className="voice text-[min(11.4vw,clamp(44px,10svh,98px))] leading-[0.94] tracking-[-0.035em]">
          Your profile is <br />
          still a blank page.
        </h1>
        <p className="mt-6 max-w-[34em] text-[17px] leading-relaxed text-pretty text-ink-primary/90">
          Conversational onboarding — build, where your clothes actually go, and what you never want to look like — turns on in Spike 2. For now Narvis works from your real Closet and whatever you type each morning.
        </p>
      </div>

      <Paper className="pb-24">
        <dl aria-label="Profile">
          <Row title="Build">
            <Values of={[profile.build]} />
          </Row>
          <Row title="Where the clothes go" flip>
            <Values of={profile.contexts} />
          </Row>
          <Row title="Never make me look like">
            <Values of={profile.antiGoals} />
          </Row>
          <Row title="Reference photo" flip>
            <div className="relative my-4 grid h-[clamp(240px,24vw,340px)] max-w-[440px] place-items-center px-[16%] text-center text-[16px] leading-relaxed text-balance text-ink-muted">
              <Rings />
              <span className="relative">One full-body shot arrives in Spike 3.</span>
            </div>
          </Row>
        </dl>
      </Paper>
    </>
  )
}

/** One part of the profile across the whole window, written on its own hill line. */
function Row({ title, flip, children }: { title: string; flip?: boolean; children: ReactNode }) {
  return (
    <div className="relative pt-[clamp(28px,3.6vw,56px)] pb-[84px]">
      <HillLine lines={2} className={cn('absolute inset-x-0 bottom-0', flip && '-scale-x-100')} />
      <div className="relative mx-auto grid max-w-[1360px] items-end gap-x-16 gap-y-4 px-4 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <dt className="voice max-w-[8em] text-[clamp(42px,6vw,92px)] leading-[0.92] tracking-[-0.035em] text-balance">{title}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  )
}

function Values({ of }: { of: string[] }) {
  const filled = of.filter(Boolean)
  return (
    <div className="voice space-y-1.5 text-[clamp(22px,2.2vw,34px)] leading-[1.2] tracking-[-0.01em]">
      {filled.length === 0 ? <span className="text-ink-muted">—</span> : filled.map((v) => <p key={v}>{v}</p>)}
    </div>
  )
}
