import {getTranslations, setRequestLocale} from 'next-intl/server';

interface Props {
  params: Promise<{locale: string}>;
}

export default async function ArchivesPage({params}: Props) {
  setRequestLocale((await params).locale);
  const tNav = await getTranslations('nav');

  return (
    <div className="projects-container container">
      <h1 className="page-heading">{tNav('archives')}</h1>
      <p className="mt-4 text-[var(--muted)]">Coming soon.</p>
    </div>
  );
}
