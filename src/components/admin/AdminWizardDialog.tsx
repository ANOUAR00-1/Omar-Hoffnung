import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export interface WizardStep {
  id: string
  label: string
}

interface AdminWizardDialogProps {
  open: boolean
  title: string
  description?: string
  icon?: ReactNode
  steps: WizardStep[]
  activeStep: number
  onStepChange: (index: number) => void
  onClose: () => void
  /** The close control needs a label in the console's own language. */
  closeLabel: string
  /** When present the body and footer are wrapped in a real form, so the save
      button is a plain submit inside it. Keeping them in one tree matters: if
      "Suivant" and "Enregistrer" share a DOM node, the browser runs the click's
      default action after React has already turned that node into a submit. */
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void
  /** Steps holding an unresolved problem, so the rail can say where to go back to. */
  problemSteps?: number[]
  /** The current step's fields. */
  children: ReactNode
  /** Retour / Suivant / Enregistrer, owned by the caller so validation stays local. */
  footer: ReactNode
}

/**
 * The console's record editor, as a stepped dialog.
 *
 * Deliberately an in-place native <dialog>, not a portal: the admin theme is
 * inherited from `.admin-shell` by DOM ancestry, and showModal() keeps the free
 * focus trap, Escape handling and inert background.
 */
export function AdminWizardDialog({
  open,
  title,
  description,
  icon,
  steps,
  activeStep,
  onStepChange,
  onClose,
  closeLabel,
  onSubmit,
  problemSteps = [],
  children,
  footer,
}: AdminWizardDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const stepsId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Announce the step that arrived, the way a page change would.
  useEffect(() => {
    if (open) headingRef.current?.focus({ preventScroll: true })
  }, [open, activeStep])

  if (!open) return null

  const current = steps[activeStep]

  return <dialog ref={dialogRef} className="ui-dialog admin-wizard" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="ui-modal admin-wizard__sheet">
      <header className="admin-wizard__head">
        {icon && <span className="admin-wizard__tile" aria-hidden="true">{icon}</span>}
        <div className="admin-wizard__titles">
          <h2 id={titleId}>{title}</h2>
          {description && <p id={descriptionId}>{description}</p>}
        </div>
        <button type="button" className="admin-wizard__close" onClick={onClose} aria-label={closeLabel}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      {steps.length > 1 && <nav className="admin-wizard__rail" aria-label={stepsId}>
        <ol>
          {steps.map((step, index) => {
            const state = index === activeStep ? 'current' : problemSteps.includes(index) ? 'problem' : index < activeStep ? 'done' : 'todo'
            return <li key={step.id}>
              <button type="button" className={`admin-wizard__step is-${state}`} onClick={() => onStepChange(index)} aria-current={index === activeStep ? 'step' : undefined}>
                <span className="admin-wizard__num" aria-hidden="true">{problemSteps.includes(index) && index !== activeStep ? '!' : index + 1}</span>
                <span>{step.label}</span>
              </button>
            </li>
          })}
        </ol>
      </nav>}

      {onSubmit ? <form className="admin-wizard__form" onSubmit={onSubmit} noValidate>
        <div className="admin-wizard__body">
          <h3 ref={headingRef} className="admin-wizard__step-title" tabIndex={-1}>{current?.label}</h3>
          {children}
        </div>
        <footer className="admin-wizard__foot">{footer}</footer>
      </form> : <>
        <div className="admin-wizard__body">
          <h3 ref={headingRef} className="admin-wizard__step-title" tabIndex={-1}>{current?.label}</h3>
          {children}
        </div>
        <footer className="admin-wizard__foot">{footer}</footer>
      </>}
    </section>
  </dialog>
}
