import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { buildAutoReplyEmail, buildOwnerEmail } from './emailTemplates';
import { validateContact } from '@/app/lib/contact';
import { clientKey, rateLimit } from '@/app/lib/rate-limit';

// 5 messages per IP per 10 minutes is plenty for a real visitor and useless for a spam run.
const CONTACT_LIMIT = 5;
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const MAX_BODY_BYTES = 20_000;

export async function POST(request: Request): Promise<NextResponse> {
    const limited = rateLimit(
        `contact:${clientKey(request)}`,
        CONTACT_LIMIT,
        CONTACT_WINDOW_MS
    );
    if (!limited.ok) {
        return NextResponse.json(
            {
                success: false,
                message:
                    'Too many messages from this connection. Please try again later.',
            },
            {
                status: 429,
                headers: { 'Retry-After': String(limited.retryAfter) },
            }
        );
    }

    const length = Number(request.headers.get('content-length') ?? 0);
    if (length > MAX_BODY_BYTES) {
        return NextResponse.json(
            { success: false, message: 'That message is too long.' },
            { status: 413 }
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { success: false, message: 'Invalid request.' },
            { status: 400 }
        );
    }

    // Hidden field real visitors never fill: pretend it worked so bots do not retry.
    const honeypot = (body as { website?: unknown } | null)?.website;
    if (typeof honeypot === 'string' && honeypot.trim()) {
        return NextResponse.json({ success: true });
    }

    const validated = validateContact(body);
    if (!validated.ok) {
        return NextResponse.json(
            { success: false, message: validated.error },
            { status: 400 }
        );
    }

    const { name, email, service, message } = validated.data;

    if (
        !process.env.SMTP_HOST ||
        !process.env.SMTP_USER ||
        !process.env.SMTP_PASS
    ) {
        console.error(
            'Contact form is missing SMTP_HOST, SMTP_USER or SMTP_PASS.'
        );
        return NextResponse.json(
            {
                success: false,
                message:
                    'Email is not configured right now. Please reach out on WhatsApp instead.',
            },
            { status: 503 }
        );
    }

    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const ownerEmail = process.env.CONTACT_EMAIL || process.env.SMTP_USER;
        // Header values must not contain line breaks, whatever the visitor typed.
        const subjectName = name.replace(/[\r\n]+/g, ' ');
        const subjectService = service.replace(/[\r\n]+/g, ' ');

        await Promise.all([
            transporter.sendMail({
                from: `"Portfolio Contact Form" <${process.env.SMTP_USER}>`,
                to: ownerEmail,
                replyTo: email,
                subject: `📩 ${subjectName} — ${subjectService} Inquiry via Portfolio`,
                html: buildOwnerEmail({ name, email, service, message }),
            }),
            transporter.sendMail({
                from: `"Abdulahad Hussain" <${process.env.SMTP_USER}>`,
                to: email,
                subject: `✅ Thank you for reaching out, ${subjectName}!`,
                html: buildAutoReplyEmail({ name, email, service, message }),
            }),
        ]);

        return NextResponse.json({
            success: true,
            message: 'Message sent successfully!',
        });
    } catch (error) {
        console.error('Contact form error:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to send message. Please try again later.',
            },
            { status: 500 }
        );
    }
}
