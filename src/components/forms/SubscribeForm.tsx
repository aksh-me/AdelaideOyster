'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { subscribe, type FormState } from '@/app/actions/forms'

/**
 * Footer signup, wired to the Server Action.
 *
 * The action deliberately returns the same success message whether the
 * address is new or already subscribed — reporting "you are already on the
 * list" turns the form into an oracle for whether a given person is a
 * customer. This component must not try to be more helpful than that.
 */
const INITIAL: FormState = { ok: false, message: '' }

export function SubscribeForm() {
  const [state, action] = useActionState(subscribe, INITIAL)

  return (
    <div>
      <form
        action={action}
        style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
      >
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
          <label htmlFor="footer-company">Company</label>
          <input id="footer-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={state.errors?.email ? true : undefined}
          aria-describedby={state.errors?.email ? 'footer-email-error' : undefined}
          className="field"
          /* Recessed, not raised. Inside the sea band a warm surface reads
             muddy against the cool ground, so the field drops to the page
             colour instead. */
          style={{ flex: '1 1 14rem', backgroundColor: 'var(--color-ground)' }}
        />
        <Submit />
      </form>

      {(state.message || state.errors?.email) && (
        <p
          role="status"
          style={{
            marginTop: '0.75rem',
            fontSize: 'var(--text-small)',
            // Bone on sea, not mist: a confirmation the visitor has to squint
            // at is not a confirmation.
            color: 'var(--color-bone)',
          }}
        >
          {state.errors?.email ?? state.message}
        </p>
      )}
    </div>
  )
}

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="btn btn-on-sea" disabled={pending} aria-busy={pending}>
      {pending ? 'Adding…' : 'Join'}
    </button>
  )
}
