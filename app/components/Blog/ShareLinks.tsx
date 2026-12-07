'use client';
import { useState } from 'react';

// Share targets are plain links; copying uses the clipboard with a visible confirmation.
export default function ShareLinks({
    url,
    title,
    className = '',
}: {
    url: string;
    title: string;
    className?: string;
}) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            /* Clipboard blocked: the URL is still visible in the address bar. */
        }
    };

    return (
        <div
            className={`flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs ${className}`}
        >
            <span className="text-muted">share</span>
            <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Share on X"
                className="hover:text-accent transition-colors"
            >
                x
            </a>
            <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Share on LinkedIn"
                className="hover:text-accent transition-colors"
            >
                linkedin
            </a>
            <button
                type="button"
                onClick={copy}
                className="hover:text-accent cursor-pointer transition-colors"
            >
                {copied ? 'copied' : 'copy link'}
            </button>
            <span aria-live="polite" className="sr-only">
                {copied ? 'Link copied to clipboard' : ''}
            </span>
        </div>
    );
}
