import {setRequestLocale} from 'next-intl/server';
import ProjectTabs, {parseTab} from '@/components/ProjectTabs';
import { projects } from '@/data/projects';

interface Props {
  params: Promise<{locale: string}>;
  searchParams: Promise<{tab?: string | string[]}>;
}

export default async function WorkPage({params, searchParams}: Props) {
  setRequestLocale((await params).locale);
  const {tab} = await searchParams;

  return (
    <div className="projects-container container">
      <ProjectTabs projects={projects} activeTab={parseTab(tab)} />
    </div>
  );
}
