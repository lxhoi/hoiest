import {useTranslations} from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { projects } from '@/data/projects';
import ProjectGallery from '@/components/ProjectGallery';
import ProjectCard from '@/components/ProjectCard';
import ProjectHeader from '@/components/ProjectHeader';

interface Props {
  params: Promise<{ locale: string; id: string }>;
}


export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const projectIndex = parseInt(id, 10);
  const project = projects[projectIndex];
  
  if (!project) {
    return { title: 'Project Not Found' };
  }

  return {
    title: `${project.title} | HOIEST`,
    description: locale === 'en' ? project.description_en : project.description,
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { locale, id } = await params;
  const t = await getTranslations({locale, namespace: 'work'});
  const projectIndex = parseInt(id, 10);
  const project = projects[projectIndex];

  if (!project) {
    notFound();
  }

  const desc = locale === 'en' ? project.description_en : project.description;
  const tags = locale === 'en' ? project.tags_en : project.tags;
  const aboutQuote = locale === 'en' ? (project as any).about_quote_en : (project as any).about_quote;
  const aboutContent = locale === 'en' ? (project as any).about_content_en : (project as any).about_content;

  // Filter other projects
  const otherProjects = projects
    .map((p, idx) => ({ ...p, idx }))
    .filter((p) => p.idx !== projectIndex && p.category === project.category)
    .slice(0, 3);

  return (
    <div className="container">
      <ProjectHeader project={project} desc={desc} tags={tags} aboutQuote={aboutQuote} aboutContent={aboutContent}>
        <ProjectGallery project={project} />
      </ProjectHeader>

      <section className="other-projects">
        <h2 className="page-heading">{t('project_other')}</h2>
        <div className="other-projects__grid">
          {otherProjects.map((p) => (
            <ProjectCard key={p.idx} project={p} index={p.idx} />
          ))}
        </div>
      </section>
    </div>
  );
}
