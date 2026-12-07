// Field limits shared by the form and the API route, so both agree on what is allowed.
export const CONTACT_LIMITS = {
    name: 100,
    email: 254,
    service: 120,
    message: 5000,
} as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactPayload = {
    name: string;
    email: string;
    service: string;
    message: string;
};

type ValidationResult =
    { ok: true; data: ContactPayload } | { ok: false; error: string };

const clean = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';

// The form's own validation can be bypassed, so the route re-checks types, lengths and the email shape.
export function validateContact(body: unknown): ValidationResult {
    if (!body || typeof body !== 'object') {
        return { ok: false, error: 'Invalid request.' };
    }

    const record = body as Record<string, unknown>;
    const name = clean(record.name);
    const email = clean(record.email);
    const service = clean(record.service);
    const message = clean(record.message);

    if (!name || !email || !service || !message) {
        return { ok: false, error: 'All fields are required.' };
    }
    if (name.length > CONTACT_LIMITS.name) {
        return { ok: false, error: 'Please shorten your name.' };
    }
    if (email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(email)) {
        return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (service.length > CONTACT_LIMITS.service) {
        return { ok: false, error: 'Please pick a service from the list.' };
    }
    if (message.length > CONTACT_LIMITS.message) {
        return {
            ok: false,
            error: `Please keep the message under ${CONTACT_LIMITS.message} characters.`,
        };
    }

    return { ok: true, data: { name, email, service, message } };
}
