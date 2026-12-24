'use client';

import {Suspense} from 'react';
import {useTranslations} from 'next-intl';
import {useSearchParams} from 'next/navigation';
import ProjectCard from '@/components/ProjectCard';
import {Project} from '@/data/projects';
import {Link} from '@/i18n/routing';

const TABS = ['all', 'branding', 'packaging'] as const;
type Tab = (typeof TABS)[number];

const TAB_TAGS: Record<Exclude<Tab, 'all'>, string> = {
  branding: 'Branding',
  packaging: 'Packaging',
};

const tabHref = (tab: Tab) => (tab === 'all' ? '/work' : `/work?tab=${tab}`);

function parseTab(param: string | null): Tab {
  // Old links use ui_ux for what is now Packaging.
  if (param === 'packaging' || param === 'ui_ux') return 'packaging';
  return param === 'branding' ? 'branding' : 'all';
}

interface ProjectTabsProps {
  projects: Project[];
}

function ProjectTabsContent({projects}: ProjectTabsProps) {
  const t = useTranslations('work');
  const activeTab = parseTab(useSearchParams().get('tab'));

  const visibleProjects = projects
    .map((project, index) => ({project, index}))
    .filter(({project}) => activeTab === 'all' || project.tags_en.includes(TAB_TAGS[activeTab]));

  return (
    <>
      <div className="projects-header">
        <h1 className="page-heading">{activeTab === 'all' ? t('title') : t(`tabs.${activeTab}`)}</h1>
        <nav className="projects-filter" aria-label={t('filter_label')}>
          {TABS.map((tab) => (
            <Link key={tab} href={tabHref(tab)} aria-current={tab === activeTab ? 'true' : undefined}>
              {t(`tabs.${tab}`)}
            </Link>
          ))}
        </nav>
      </div>

      <div className="projects-masonry">
        {visibleProjects.map(({project, index}, position) => (
          <div key={index} className="projects-masonry__item">
            <ProjectCard project={project} index={index} eager={position < 2} />
          </div>
        ))}
      </div>
    </>
  );
}

export default function ProjectTabs(props: ProjectTabsProps) {
  return (
    <Suspense>
      <ProjectTabsContent {...props} />
    </Suspense>
  );
}
