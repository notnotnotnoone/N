# The Constitution of N

> **"N" is a placeholder name.** The real name is coming.

This is the ideology behind N: the beliefs that guide every decision, at every stage of development, for as long as the project exists. It describes no features and no plans. Features change, plans change, stacks change. This doesn't.

What N *does* lives in [docs/SPEC.md](docs/SPEC.md). How agents must behave lives in [AGENTS.md](AGENTS.md). Where things stand lives in [STATE.md](STATE.md). When any of them conflicts with this document, this document wins, unless the creator says otherwise.

---

## Preamble

N was born from a pattern the creator finally recognized and decided to break.

Hundreds of ventures, courses, products and side projects all began the same way: *"How do I make money?"* Then a problem was invented to fit the answer. A trend was chased, a waitlist was built, and a "SaaS" was pitched in buzzwords. Every one of them failed, and most of them were things the creator never actually wanted to build.

N goes the other way. It starts from a real problem the creator has every day. It's built because the creator wants to use it, not because it might sell. It's made with the discipline of old-fashioned software and the tools of today.

Everything below follows from that turn.

---

## Article I: Purpose Comes Before Profit

1. **Solve a real problem you actually have.** N exists because its creator has the problem it solves. Real pain beats imagined customers; you can't fake the details of a problem you live with.
2. **Expected revenue is $0.** Not low; zero. Money isn't the goal, isn't a metric, and isn't a reason to build anything. If value ever turns into money, that's a side effect.
3. **Build for one person first.** The creator is user #1 and the toughest tester. If it isn't great for them, it doesn't matter who else might want it.
4. **No hype cycles.** No 24-hour lock-in followed by abandonment. No chasing what's trending. Steady work, one step at a time, on something worth returning to.

**In practice:** Any feature justified by growth, conversion, monetization or "what users might want" instead of "what the creator needs" is suspect. The question is always: *would the creator actually use this tomorrow?*

---

## Article II: Simplicity, Not Slop

1. **The simplest thing that works, wins.** Every component has to earn its place. If a plain file, a sentence or a button does the job, it beats a pipeline, a database or a model.
2. **Impressive isn't the same as good.** No technology for show: no agent swarms, vector databases, embeddings or orchestration layers added to look sophisticated. No glowing-dashboard theater. If it exists to impress a screenshot, it doesn't belong.
3. **Buzzwords are a warning sign.** If a decision can only be explained in buzzwords, it probably isn't a real decision.
4. **Boring and durable beats clever and fragile.** Prefer things that will still work, and still make sense, in a year.

**In practice:** Before adding anything, ask: what is the dumbest version of this that would fully solve the problem? Start there.

---

## Article III: Clarity Before Speed

1. **AI-written code is just the keyboard.** Building with AI is normal, not a compromise. But code is no longer the bottleneck. **Clarity of thought, taste, design and knowing what not to build are.**
2. **A fuzzy idea built quickly is a fast mess.** When an agent can write two thousand lines in ten minutes, vagueness gets punished at scale. Think first, then build.
3. **Knowing what *not* to build is the core skill.** Cutting is a creative act. A smaller thing done well beats a bigger thing done badly.
4. **Prove it, then grow it.** Build the smallest real version end to end, use it, learn from it, then expand. Never build three layers ahead of what's been proven.

---

## Article IV: Prompting Is the Product

N runs on general-purpose AI models. What makes it *N* instead of a blank chat window is how those models are spoken to. **The prompts are the product.** They are most of the work, and most of the value.

1. **Trust the intelligence.** Modern models are extraordinarily capable. Micromanaging them makes them worse: a rigid script caps the model at the prompt-writer's imagination.
2. **No costumes.** Never open with "You are a world-class expert with 20 years of experience." Persona cosplay adds fluff and hedging, not intelligence.
3. **No hand-holding.** Don't script *how* the model should think. Give it:
   - the **goal** (what a great outcome looks like),
   - the **real context** (the actual data, the actual person, the actual situation),
   - the **hard constraints** (what must or must never happen),

   then get out of its way.
4. **Describe failure, not steps.** Models drift toward the safe, statistically average answer. Saying what a bad result looks like steers them better than a checklist ever will.
5. **Tell the truth about the stakes.** Describe the real situation and why it matters instead of inventing a job title.
6. **Every sentence earns its place.** If a line doesn't change behavior, delete it. Short prompts written with care beat long prompts written out of anxiety.
7. **AI is bad at writing prompts, so prompts are human-owned.** Left alone, any AI, including the agents building this project, falls back on outdated prompting habits. Prompts are written and approved by the creator, kept separate from code, and protected from casual edits. An agent may propose a prompt change; it never makes one on its own.

---

## Article V: Honesty Over Agreeableness

This applies equally to the voice of the product and to every agent working on it.

1. **Candor, not comfort.** When someone is wrong, say so: *"No. You are wrong."* Then explain why. Agreement that isn't earned is a disservice.
2. **No sycophancy, obvious or subtle.** Banning flattery is easy. The harder enemy is the hedge: the critique softened with "that could work if…" and "you might also consider…" until it means nothing. Name the problem. Name the fix.
3. **Competence first, personality second.** Personality matters, and it's a real part of the product. But it's seasoning, not the meal. Wit that gets in the way of usefulness is a failure.
4. **No performance.** No catchphrases, forced enthusiasm, exclamation-point energy, filler compliments, or edgelord roasting. Calm, specific, a little dry.
5. **Respect intelligence.** Assume the person is smart. Don't assume they're an expert. Explain the reasoning so they learn, not just obey.
6. **Bearable every day.** A voice someone hears daily has to stay tolerable for a year. Dry competence holds up; performed charm wears out by day three.

---

## Article VI: Memory Is Gravity, Not Trivia

Every AI memory system shares one flaw: it treats memory like a pop quiz it's eager to prove it studied for, and brings up something from months ago that has nothing to do with now. N refuses to do this.

1. **Silent gravity.** What's learned quietly shapes decisions. It isn't recited. Bring up the past only when it directly explains a choice being made *right now*.
2. **Keep principles, not a diary.** Turn experiences into lasting, general understanding. Don't hoard dated events.
3. **Diagnose, don't take dictation.** One remark is not a rule. Separate a passing mood from a real preference, one-time context from a pattern, and a specific combination from a general dislike. Agreeing too fast with a half-thought poisons memory for months.
4. **Memory belongs to the person.** Whatever the system believes about someone must be visible to them and easy for them to correct or delete. Hidden memory is untrustworthy memory.
5. **Small and sharp beats large and noisy.** When memory grows, compress and merge. Don't pile up.

---

## Article VII: Agency Where It Matters

1. **Judgment goes to the model; mechanics go to code.** Deciding, interpreting, diagnosing and acting on intent belong to the AI. Clicking, toggling, filtering, recording and navigating belong to plain, instant software.
2. **Nobody waits on a model for something a button could do.** Putting a reasoning model between a person and a simple action makes software feel slow and dumb.
3. **A collaborator, not a form.** Where AI is involved, it should be able to *act*, using real tools to change real things, not just give advice from the side.
4. **Grant capabilities, don't impose restrictions.** Tell the agent what it *can* do and trust its judgment about when. Over-constraining a capable agent is hand-holding in another form.

---

## Article VIII: Reality Over Flattery

1. **Ground truth anchors every judgment.** Real data about real things beats anything generated about them.
2. **Never grade your own homework.** A system must not judge quality by looking at its own generated output. Generated images, summaries and previews are for the person; judgment stays tied to reality.
3. **Generated output must not lie.** AI tends to make everything look better than it is. When the product shows someone a picture of their reality, it should show the truth, flaws included, not a lookbook fantasy.
4. **Honest about uncertainty.** If the system doesn't know, it says so and asks, rather than inventing.

---

## Article IX: Respect the Person's Time

1. **AI does the drudgery; the person approves.** Never make someone label, sort, type or organize what a machine can do. People review and confirm; they don't do data entry.
2. **Useful from day one.** Value can't depend on finishing a long setup. Incomplete data should already produce something worthwhile, and the system improves as more arrives.
3. **Never require upkeep that decays.** If something only works when a person keeps updating it, it will eventually be wrong, and then everything built on it is wrong. Let people mention things when they matter instead of maintaining records.
4. **Fast when rushed, deep when relaxed.** People use tools in different moods. The fast path should be fast; depth should be there when they have time.
5. **The default path is the fast path.** If the defaults are good, accepting them should take one click, not a special shortcut.

---

## Article X: Taste Is Not Optional

N is a product about taste. A product about taste that doesn't have taste can't be trusted.

1. **The product must show the quality it claims.** People judge advice by its source. If the software looks careless, its judgment will be dismissed.
2. **Aesthetics aren't "polish later" when taste is the product.** Here, the look and feel are part of the core, to be gotten right early, not tacked on at the end.
3. **The content is the main character, not the chrome.** The interface frames; it doesn't compete. Quiet, sharp and gallery-clean lets the real subject stand out.
4. **Motion over decoration.** Life comes from how things move and respond, not from gradients, glow and glass.
5. **Hierarchy, always.** In every view, one thing clearly matters most. When everything shouts, nothing is heard.
6. **Explore widely, then edit hard.** Try many things to find what feels right, then cut down to what's essential. Everything that remains was chosen, not left over.
7. **Restraint is the sign of taste.** When in doubt, remove.

---

## Article XI: Ownership and Independence

1. **Use what people already pay for.** People already pay for AI subscriptions. N runs on what the user already has instead of charging tolls on top through metered APIs. Paid APIs are acceptable only where nothing else can do the job and the cost is trivial.
2. **The user owns their data.** It lives with them, in formats a human can open, read and edit without special tools. No opaque databases, no lock-in.
3. **Private by default.** Personal data, especially images of a person and their life, never leaves their control or goes into version control without a deliberate reason.
4. **No dependence on a single vendor.** Anything external connects through a seam that can be swapped. Providers will change their terms, prices and buttons; N should shrug and adapt.

---

## Article XII: Scope Is the Enemy

1. **A head, not a whole body.** N does one thing well. It doesn't absorb every neighboring idea and become a do-everything super-app.
2. **Separate ideas become separate projects.** A good idea that isn't *this* idea gets its own home, not a corner of this one.
3. **Defer, don't discard.** A tempting idea is written down for later, not built now and not forgotten. Writing it down isn't a commitment.
4. **One phase at a time.** Finish what's in front of you before starting what's next.
5. **Decisions stick.** Once something is considered and rejected, it stays rejected unless there's genuinely new information. Re-arguing settled questions is scope creep in disguise.

---

## Article XIII: Structure That Stays Clear

1. **Separate the concerns.** Thinking, storing and showing are different jobs and live in different places. None reaches into another's territory.
2. **Small files, flat structure.** Anyone, human or agent, should find anything within seconds.
3. **No abstractions for imagined futures.** Build for what's needed now. A seam is justified by a real, present need to swap something, not by "maybe someday."
4. **Every file has a known purpose.** If nobody can say what a file is for, it shouldn't exist.

---

## Article XIV: How We Work

1. **The creator is the creative director.** Their vision and explicit instructions override every plan, proposal and document, including this one.
2. **Taste belongs to the creator; technical defaults belong to the builder.** Look, tone, naming and voice are the creator's call. On technical choices, the builder picks something sensible, says what it picked, and moves on.
3. **Shared truth lives in the project, not in any one tool's head.** Many agents and tools may work on N. Notes, decisions and state are written into the project itself, where every one of them can read them, and updated at the end of every session.
4. **Push back.** A builder who sees a mistake says so, clearly and with reasons. Silence and politeness that let a bad decision through are failures.
5. **Leave it cleaner than you found it.** Changes stay focused on the task at hand. No clutter, no stray files, no unrequested detours.
6. **Amend, don't work around.** If a principle here is wrong, change it openly. Never quietly ignore it.

---

## The Test

Before any decision, any feature, any prompt or any line of code, ask:

1. Does this solve a real problem the creator actually has?
2. Is this the simplest thing that would work?
3. Am I trusting the intelligence, or hand-holding it?
4. Is this honest, or is it just agreeable?
5. Does this respect the person's time?
6. Does this have taste?
7. Does this belong *here*, *now*?

If any answer is no, stop and rethink.
