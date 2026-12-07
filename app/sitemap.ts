import type { MetadataRoute } from 'next';
import { experienceData, serviceData, workData } from '@/assets/assets';
import { getAllPosts } from './lib/blog';
import { siteConfig } from './lib/site-config';

export default function sitemap(): MetadataRoute.Sitemap {
    const posts = getAllPosts();
    const postDate = (slug: string) => {
        const post = posts.find((p) => p.slug === slug);
        return post ? new Date(post.updated ?? post.date) : null;
    };

    const paths = [
        '',
        '/about',
        '/work',
        '/experience',
        '/education',
        '/services',
        '/certificates',
        '/blog',
        ...posts.map((p) => `/blog/${p.slug}`),
        '/contact',
        ...workData.map((p) => `/work/${p.slug}`),
        ...experienceData.map((e) => `/experience/${e.slug}`),
        ...serviceData.map((s) => `/services/${s.slug}`),
    ];
    // Video sitemap entries, so Google finds the demo videos and not just their pages.
    const videos = Object.fromEntries(
        workData.flatMap((p) =>
            p.demo
                ? [
                      [
                          `/work/${p.slug}`,
                          [
                              {
                                  title: `${p.title} app demo`,
                                  description: p.summary,
                                  thumbnail_loc: `${siteConfig.url}${p.demo.poster}`,
                                  content_loc: `${siteConfig.url}${p.demo.video}`,
                                  duration: p.demo.durationSec,
                                  publication_date: p.demo.uploadDate,
                              },
                          ],
                      ],
                  ]
                : []
        )
    );
    const newestPost = posts[0]
        ? new Date(posts[0].updated ?? posts[0].date)
        : null;

    return paths.map((path) => {
        const isPost = path.startsWith('/blog/');
        const lastModified =
            (isPost ? postDate(path.slice('/blog/'.length)) : null) ??
            (path === '/blog' ? newestPost : null) ??
            new Date(siteConfig.contentUpdated);

        return {
            url: `${siteConfig.url}${path}`,
            lastModified,
            changeFrequency: 'monthly',
            priority:
                path === ''
                    ? 1.0
                    : isPost
                      ? 0.7
                      : path.split('/').length > 2
                        ? 0.6
                        : 0.8,
            ...(videos[path] && { videos: videos[path] }),
        };
    });
}
