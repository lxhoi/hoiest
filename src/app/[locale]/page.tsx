import {setRequestLocale} from 'next-intl/server';
import ProjectTabs from '@/components/ProjectTabs';
import { projects } from '@/data/projects';

interface Props {
  params: Promise<{locale: string}>;
}

export default async function HomePage({params}: Props) {
  setRequestLocale((await params).locale);

  return (
    <section className="projects-container container" id="projects">
      <ProjectTabs projects={projects} />
    </section>
  );
}
