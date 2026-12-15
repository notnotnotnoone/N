import { cn } from '../lib/utils'

/** Text that is simply editable where it sits. */
export function InlineEdit({
  value,
  onChange,
  label,
  className,
  placeholder,
  autoFocus,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  className?: string
  placeholder?: string
  autoFocus?: boolean
}) {
  return (
    <textarea
      rows={1}
      value={value}
      aria-label={label}
      placeholder={placeholder}
      autoFocus={autoFocus}
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === 'Escape') {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      className={cn(
        'inline-edit field-sizing-content block w-full shrink-0 resize-none rounded-[3px] outline-none transition-[background-color] duration-150 hover:bg-mist-peach/25 focus:bg-mist-peach/35',
        className,
      )}
    />
  )
}
