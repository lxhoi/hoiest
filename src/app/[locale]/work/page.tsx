import ProjectTabs from '@/components/ProjectTabs';
import { projects } from '@/data/projects';

export default function WorkPage() {
  return (
    <div className="projects-container container">
      <ProjectTabs projects={projects} />
    </div>
  );
}
