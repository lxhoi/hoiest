import {ArrowRight} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/routing';
import {Project} from '@/data/projects';
import LazyCover from './LazyCover';

interface Props {
  project: Project;
  index: number;
  eager?: boolean;
}

export default function ProjectCard({project, index, eager}: Props) {
  const t = useTranslations('work');

  return (
    <Link href={`/project/${index}`} className="project-card">
      <LazyCover
        src={`${project.folder}/${project.thumbnail || project.images[0]}`}
        ratio={project.thumbnail_ratio}
        eager={eager}
      />
      <p className="project-card__tags">{project.tags_en.join(', ')}</p>
      <h3 className="project-card__title">{project.title}</h3>
      <span className="project-card__cta">
        {t('view_project')}
        <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
      </span>
    </Link>
  );
}
