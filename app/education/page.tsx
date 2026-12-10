import type { Metadata } from 'next';
import { breadcrumbs, pageMeta, personRef } from '@/app/lib/seo';
import { siteConfig } from '@/app/lib/site-config';
import { educationData } from '@/assets/assets';
import Education from '../components/Education/Education';
import PageHeader from '../components/ui/PageHeader';
import JsonLd from '../components/ui/JsonLd';

export const metadata: Metadata = pageMeta(
    'Computer Science Engineer From UET Lahore With an AI Project',
    'Abdulahad Hussain studied B.Sc. Computer Science at UET Lahore. His final year project, Zabaan-e-Kissan, is an Urdu AI app for crop disease detection.',
    '/education',
    undefined,
    'website',
    { absoluteTitle: true }
);

const fyp = educationData.project;

export default function EducationPage() {
    return (
        <main id="main-content" tabIndex={-1}>
            <JsonLd
                data={{
                    '@graph': [
                        breadcrumbs([
                            { name: 'Education', path: '/education' },
                        ]),
                        {
                            '@type': 'VideoObject',
                            '@id': `${siteConfig.url}/education#demo`,
                            name: `${fyp.title} app demo`,
                            description: fyp.summary,
                            thumbnailUrl: `${siteConfig.url}${fyp.demo.poster}`,
                            contentUrl: `${siteConfig.url}${fyp.demo.video}`,
                            uploadDate: fyp.demo.uploadDate,
                            duration: `PT${fyp.demo.durationSec}S`,
                            author: personRef,
                        },
                    ],
                }}
            />
            <PageHeader
                path={[{ label: 'education' }]}
                title={
                    <>
                        Where I <span className="text-accent">studied</span>.
                    </>
                }
                intro="Computer Science at UET Lahore, alongside a full-time engineering job and an AI final year project."
            />
            <Education page />
        </main>
    );
}
