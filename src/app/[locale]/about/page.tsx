import {setRequestLocale} from 'next-intl/server';
import AboutAwwward from '@/components/AboutAwwward';

interface Props {
  params: Promise<{locale: string}>;
}

export default async function AboutPage({params}: Props) {
  setRequestLocale((await params).locale);

  return (
    <div>
      <AboutAwwward />
    </div>
  );
}
