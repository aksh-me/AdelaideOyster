'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { submitEnquiry, type FormState } from '@/app/actions/forms'

/* ==========================================================================
   ENQUIRY FORM

   Wired to the Server Action that has existed since the collections were
   built. The action validates again server-side — the HTML constraints here
   are a convenience for the person filling it in, not a control, because
   nothing stops a POST that never ran them.

   The error state is rendered from the action's own `errors` map rather than
   from a parallel client-side validator, so there is exactly one definition of
   what counts as valid.
   ========================================================================== */

const INITIAL: FormState = { ok: false, message: '' }

export function EnquiryForm() {
  const [state, action] = useActionState(submitEnquiry, INITIAL)

  if (state.ok) {
    return (
      <div className="card" style={{ padding: '2rem' }} role="status">
        <p style={{ fontSize: 'var(--text-h3)', fontFamily: 'var(--font-display)' }}>
          Thanks — that&rsquo;s with us.
        </p>
        <p
          className="measure"
          style={{ marginTop: '0.75rem', fontSize: 'var(--text-body)', color: 'var(--color-stone)' }}
        >
          {state.message}
        </p>
      </div>
    )
  }

  return (
    <form action={action} className="card" style={{ padding: 'clamp(1.5rem, 3vw, 2rem)' }} noValidate>
      {/* Honeypot. Hidden from sight and from assistive tech, and never
          focusable — a real person cannot fill it by accident. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div style={{ display: 'grid', gap: '1.25rem' }}>
        <Row>
          <Field label="Your name" name="name" required error={state.errors?.name} autoComplete="name" />
          <Field
            label="Email"
            name="email"
            type="email"
            required
            error={state.errors?.email}
            autoComplete="email"
          />
        </Row>

        <Row>
          <Field label="Phone" name="phone" type="tel" hint="Optional" autoComplete="tel" />
          <Field label="Roughly when?" name="eventDate" type="date" hint="Optional" />
          <Field
            label="How many people?"
            name="guests"
            type="number"
            min={1}
            hint="A rough number is fine"
            error={state.errors?.guests}
          />
        </Row>

        <div>
          <label htmlFor="kind" className="label" style={{ display: 'block', marginBottom: '0.4rem' }}>
            What kind of thing
          </label>
          <select id="kind" name="kind" className="field" defaultValue="group">
            <option value="group">A group booking</option>
            <option value="buyout">The whole room</option>
            <option value="corporate">Something for work</option>
            <option value="other">Something else</option>
          </select>
        </div>

        <div>
          <label htmlFor="message" className="label" style={{ display: 'block', marginBottom: '0.4rem' }}>
            Tell us what you have in mind
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            className="field"
            maxLength={2000}
            placeholder="Date, rough headcount, whether you want the room to yourselves, anything we should know about the group."
          />
        </div>

        {!state.ok && state.message && (
          <p
            role="alert"
            /* persimmon-deep, not persimmon: 6.02:1 on bone. An error message
               is the last thing that should sit at the contrast floor. */
            style={{ fontSize: 'var(--text-small)', color: 'var(--color-persimmon-deep)' }}
          >
            {state.message}
          </p>
        )}

        <div>
          <Submit />
          <p style={{ marginTop: '0.85rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}>
            We read these properly. If it is urgent, call the room instead —
            it is faster.
          </p>
        </div>
      </div>
    </form>
  )
}

function Submit() {
  // useFormStatus reads the pending state of the enclosing form, so the button
  // needs no state of its own and cannot fall out of sync with the action.
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="btn btn-primary" disabled={pending} aria-busy={pending}>
      {pending ? 'Sending…' : 'Send the enquiry'}
    </button>
  )
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        gap: '1.25rem',
        gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))',
      }}
    >
      {children}
    </div>
  )
}

function Field({
  label,
  name,
  type = 'text',
  required = false,
  hint,
  error,
  min,
  autoComplete,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  hint?: string
  error?: string
  min?: number
  autoComplete?: string
}) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined
  return (
    <div>
      <label htmlFor={name} className="label" style={{ display: 'block', marginBottom: '0.4rem' }}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        min={min}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="field"
        style={{ width: '100%' }}
      />
      {error ? (
        <p
          id={`${name}-error`}
          style={{
            marginTop: '0.35rem',
            fontSize: 'var(--text-small)',
            color: 'var(--color-persimmon-deep)',
          }}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${name}-hint`}
          style={{ marginTop: '0.35rem', fontSize: 'var(--text-small)', color: 'var(--color-stone)' }}
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
}
