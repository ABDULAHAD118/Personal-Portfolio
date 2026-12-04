import type { Project } from '@/assets/assets';

export type ResolvedDownload = {
    label: string;
    note: string;
    href: string;
    file?: string;
};

// Latest GitHub release of a project, re-checked hourly so new builds show up without a redeploy.
// Without a response, every button points at the releases page instead.
export async function latestDownloads(
    p: Project
): Promise<{ version?: string; downloads: ResolvedDownload[] }> {
    if (!p.release || !p.downloads) return { downloads: [] };
    const fallback = `https://github.com/${p.release}/releases/latest`;
    let release:
        | {
              tag_name: string;
              assets: { name: string; browser_download_url: string }[];
          }
        | undefined;
    try {
        const res = await fetch(
            `https://api.github.com/repos/${p.release}/releases/latest`,
            {
                headers: { Accept: 'application/vnd.github+json' },
                next: { revalidate: 3600 },
            }
        );
        if (res.ok) release = await res.json();
    } catch {
        // Network failure at build time: fall back to the releases page.
    }
    return {
        version: release?.tag_name.replace(/^v/, ''),
        downloads: p.downloads.map((d) => {
            const asset = release?.assets.find((a) =>
                a.name.endsWith(`-${d.file}`)
            );
            return {
                label: d.label,
                note: d.note,
                href: asset?.browser_download_url ?? fallback,
                file: asset?.name,
            };
        }),
    };
}
