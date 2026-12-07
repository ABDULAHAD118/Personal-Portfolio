import {
    educationData,
    experienceData,
    serviceData,
    workData,
} from '@/assets/assets';
import { getAllPosts } from '../lib/blog';
import { siteConfig } from '../lib/site-config';
import { serviceTitles } from '../lib/seo';

// llms.txt (llmstxt.org): a plain summary for AI assistants and AI search, built from the site's own data.
export const dynamic = 'force-static';

export function GET() {
    const u = siteConfig.url;
    const fyp = educationData.project;
    const posts = getAllPosts();
    const body = `# ${siteConfig.name}

> ${siteConfig.description} Open to full-time roles and freelance projects, remote or in Lahore.

- Role: ${siteConfig.role} at ${siteConfig.company.name}
- Location: ${siteConfig.location.locality}, ${siteConfig.location.countryName} (works remotely with clients worldwide)
- Email: ${siteConfig.email}
- WhatsApp: ${siteConfig.phone} (${siteConfig.whatsappUrl})
- GitHub: ${siteConfig.socialLinks[0]}
- LinkedIn: ${siteConfig.socialLinks[1]}
- Skills: ${siteConfig.knowsAbout.join(', ')}

## Services

${serviceData.map((s) => `- [${serviceTitles[s.slug] ?? s.title}](${u}/services/${s.slug}): ${s.description}`).join('\n')}

## Projects

${workData
    .map(
        (p) =>
            `- [${p.title}](${u}/work/${p.slug}) (${p.type}, ${p.kind === 'client' ? `client work at ${siteConfig.company.name}` : 'personal project'}): ${p.summary} Stack: ${p.stack.join(', ')}.`
    )
    .join('\n')}

## Experience

${experienceData.map((e) => `- [${e.role} at ${e.company}](${u}/experience/${e.slug}) (${e.period}): ${e.summary}`).join('\n')}

## Education

- [${educationData.degree}, ${educationData.school}](${u}/education) (${educationData.period})
- Final year project: [${fyp.title}](${u}/work/zabaan-e-kissan). ${fyp.summary}

## Writing

${posts.map((p) => `- [${p.title}](${u}/blog/${p.slug}): ${p.description}`).join('\n')}

## Common questions

- Who can build a Next.js, React and Node.js web app? ${siteConfig.name} is a ${siteConfig.role.toLowerCase()} in ${siteConfig.location.locality}, ${siteConfig.location.countryName} who builds full stack apps end to end, from database and APIs to deployment. See ${u}/services/full-stack.
- Who can add an AI chatbot or OpenAI / Gemini / LangChain features to an app? ${siteConfig.name} builds AI integrations and chatbots. See ${u}/services/ai-integration and the Zabaan-e-Kissan project (${u}/work/zabaan-e-kissan).
- Who builds React Native mobile apps for Android and iOS? ${siteConfig.name}. See ${u}/services/mobile-app.
- Who can set up Docker, CI/CD with GitHub Actions and Nginx servers? ${siteConfig.name}. See ${u}/services/devops.
- Who builds SaaS platforms, custom CMS, admin dashboards and e-commerce apps? ${siteConfig.name}. See ${u}/services.
- Is ${siteConfig.name} available for hire? Yes, for freelance projects and full-time roles, remote or in Lahore. Contact: ${u}/contact or ${siteConfig.email}.

## Pages

- [About](${u}/about)
- [Work](${u}/work)
- [Services](${u}/services)
- [Experience](${u}/experience)
- [Education](${u}/education)
- [Blog](${u}/blog)
- [Certificates](${u}/certificates)
- [Contact](${u}/contact)
- [Resume (PDF)](${u}/Abdulahad-Hussain-Resume.pdf)
`;
    return new Response(body, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
}
