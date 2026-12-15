export function App() {
  return (
    <div className="min-h-screen bg-paper-ground text-ink-primary paper-grain flex items-center justify-center p-8">
      <div className="max-w-lg w-full border border-hairline bg-paper-garment p-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          0.1.0 · Fuji Morning Scaffold
        </p>
        <h1 className="mt-3 font-serif text-3xl leading-snug text-ink-primary">
          Good morning. The room is ready.
        </h1>
        <p className="mt-3 text-sm text-ink-muted leading-relaxed">
          Vite, React 19, TypeScript, Tailwind CSS v4, Motion, and Radix UI primitives are wired.
        </p>
      </div>
    </div>
  )
}

export default App
