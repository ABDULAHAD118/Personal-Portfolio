import type { TocItem } from '@/app/lib/blog';

function Links({ items }: { items: TocItem[] }) {
    return (
        <ul className="border-line mt-4 space-y-2 border-l">
            {items.map((item) => (
                <li
                    key={item.id}
                    className={item.depth === 3 ? 'pl-8' : 'pl-4'}
                >
                    <a
                        href={`#${item.id}`}
                        className="text-muted hover:text-accent block text-sm leading-snug transition-colors"
                    >
                        {item.text}
                    </a>
                </li>
            ))}
        </ul>
    );
}

// Desktop rail: stays beside the article while it scrolls.
export default function TableOfContents({ items }: { items: TocItem[] }) {
    if (items.length < 2) return null;

    return (
        <nav aria-label="On this page">
            <p className="text-muted font-mono text-[0.6875rem] tracking-[0.2em] uppercase">
                on this page
            </p>
            <Links items={items} />
        </nav>
    );
}

// Mobile: the same list, collapsed until opened.
export function TableOfContentsDisclosure({ items }: { items: TocItem[] }) {
    if (items.length < 2) return null;

    return (
        <details className="border-line bg-panel/50 mb-10 rounded-lg border">
            <summary className="text-muted cursor-pointer px-4 py-3 font-mono text-[0.6875rem] tracking-[0.2em] uppercase">
                on this page
            </summary>
            <div className="px-4 pb-4">
                <Links items={items} />
            </div>
        </details>
    );
}
