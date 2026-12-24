import Image from 'next/image';
import {ArrowRight} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/routing';
import {Project} from '@/data/projects';

interface Props {
  project: Project;
  index: number;
}

export default function ProjectCard({project, index}: Props) {
  const t = useTranslations('work');

  return (
    <Link href={`/project/${index}`} className="project-card">
      <div className="project-card__cover">
        <Image
          src={`${project.folder}/${project.thumbnail || project.images[0]}`}
          alt=""
          fill
          unoptimized
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
      <p className="project-card__tags">{project.tags_en.join(', ')}</p>
      <h3 className="project-card__title">{project.title}</h3>
      <span className="project-card__cta">
        {t('view_project')}
        <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
      </span>
    </Link>
  );
}
