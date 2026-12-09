import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from './icons'

type Props = {
  title: string
  /** Label for the right-hand affordance; omitted hides it. */
  nextLabel?: string
  onBack?: () => void
  onNext?: () => void
  children?: ReactNode
}

export function TopBar({ title, nextLabel, onBack, onNext, children }: Props) {
  return (
    <header className="topbar">
      <div className="topbar__left">
        <button type="button" className="circle-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft />
        </button>
        <h1 className="topbar__title">{title}</h1>
      </div>

      <div className="topbar__right">
        {children}
        {nextLabel && (
          <button type="button" className="topbar__next" onClick={onNext}>
            <span>{nextLabel}</span>
            <span className="circle-btn circle-btn--sm">
              <ChevronRight size={16} />
            </span>
          </button>
        )}
      </div>
    </header>
  )
}
