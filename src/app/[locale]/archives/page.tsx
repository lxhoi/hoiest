import { useTranslations } from 'next-intl';

export default function ArchivesPage() {
  const tNav = useTranslations('nav');

  return (
    <div className="projects-container container">
      <h1 className="page-heading">{tNav('archives')}</h1>
      <p className="mt-4 text-[var(--muted)]">Coming soon.</p>
    </div>
  );
}
