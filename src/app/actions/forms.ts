'use server'

import { getPayload } from 'payload'
import config from '@payload-config'

/* ==========================================================================
   SERVER ACTIONS — first-party capture

   Both actions write through Payload's local API, which runs in-process and
   bypasses collection access control. That is why both collections set
   `create: () => false`: the public REST API cannot write to them, only these
   validated paths can.

   Validation is duplicated server-side on purpose. Client-side validation is a
   convenience for the user; it is not a control, because nothing stops a POST
   that never ran it.
   ========================================================================== */

export type FormState = {
  ok: boolean
  message: string
  /** Field-level errors, keyed by input name. */
  errors?: Record<string, string>
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Every page allowed to submit an enquiry. See the note in submitEnquiry. */
const SOURCES = ['/private-events', '/contact'] as const

function clean(value: FormDataEntryValue | null, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function submitEnquiry(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  // Honeypot. A real person never fills a field they cannot see; bots fill
  // everything. Silently succeed so the bot does not learn it was caught.
  if (clean(formData.get('company'))) {
    return { ok: true, message: 'Thanks — we’ll be in touch.' }
  }

  const name = clean(formData.get('name'), 120)
  const email = clean(formData.get('email'), 200)
  const phone = clean(formData.get('phone'), 40)
  const message = clean(formData.get('message'), 2000)
  const kind = clean(formData.get('kind'), 40) || 'group'
  const guestsRaw = clean(formData.get('guests'), 10)
  const eventDate = clean(formData.get('eventDate'), 40)

  // Whitelisted, never taken as given. `source` arrives in the payload so one
  // form component can serve several routes, which also means anyone can POST
  // an arbitrary string into a field the owner reads in the admin panel.
  const claimedSource = clean(formData.get('source'), 40)
  const source = (SOURCES as readonly string[]).includes(claimedSource)
    ? claimedSource
    : '/private-events'

  const errors: Record<string, string> = {}
  if (name.length < 2) errors.name = 'Tell us who you are.'
  if (!EMAIL.test(email)) errors.email = 'That email does not look right.'
  const guests = guestsRaw ? Number(guestsRaw) : undefined
  if (guestsRaw && (!Number.isFinite(guests) || guests! < 1)) {
    errors.guests = 'How many people, roughly?'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, message: 'Have another look at the highlighted fields.', errors }
  }

  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'leads',
      data: {
        name,
        email,
        phone: phone || undefined,
        message: message || undefined,
        kind: kind as 'group' | 'buyout' | 'corporate' | 'other',
        guests,
        eventDate: eventDate || undefined,
        status: 'new',
        source,
      },
    })
    return {
      ok: true,
      message: 'Got it. We read these properly and will come back to you within a day.',
    }
  } catch {
    // The specific error is deliberately not surfaced — it can leak schema
    // details, and the visitor can do nothing with it either way.
    return {
      ok: false,
      message:
        'Something broke on our end. Call the room on (709) 722-7222 and we’ll sort it.',
    }
  }
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  if (clean(formData.get('company'))) return { ok: true, message: 'You’re on the list.' }

  const email = clean(formData.get('email'), 200)
  if (!EMAIL.test(email)) {
    return { ok: false, message: '', errors: { email: 'That email does not look right.' } }
  }

  try {
    const payload = await getPayload({ config })
    const existing = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      // Already known. Do not report that the address exists — that turns the
      // form into an oracle for whether a given person is a customer.
      return { ok: true, message: 'You’re on the list.' }
    }

    await payload.create({
      collection: 'subscribers',
      data: { email, status: 'subscribed', source: 'footer' },
    })
    return { ok: true, message: 'You’re on the list. We don’t email often.' }
  } catch {
    return { ok: false, message: 'That didn’t save. Try again in a moment.' }
  }
}
