import ProjectTabs from '@/components/ProjectTabs';
import { projects } from '@/data/projects';

export default function HomePage() {
  return (
    <section className="projects-container container" id="projects">
      <ProjectTabs projects={projects} limit={6} showViewMore />
    </section>
  );
}
