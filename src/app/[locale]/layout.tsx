import {NextIntlClientProvider} from 'next-intl';
import {getMessages} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {cookies} from 'next/headers';
import {Fraunces, Inter} from 'next/font/google';
import './globals.css';
import AppShell from '@/components/AppShell';
import {SIDEBAR_COOKIE} from '@/lib/sidebar';
import {projects} from '@/data/projects';
import Footer from '@/components/Footer';
import SmoothScroll from '@/components/SmoothScroll';

const inter = Inter({ subsets: ['latin', 'vietnamese'], variable: '--font-inter' });
const fraunces = Fraunces({ subsets: ['latin', 'vietnamese'], variable: '--font-fraunces' });

export const metadata = {
  title: 'Lê Xuân Hội | HOIEST',
  description: 'Portfolio of Lê Xuân Hội, a Visual & Product Designer specializing in UI/UX, brand identity, and design systems.',
  icons: {
    icon: '/logo/favicon.svg',
  },
};

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
 
  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();
  const cookieStore = await cookies();
  const sidebarCollapsed = cookieStore.get(SIDEBAR_COOKIE)?.value === '1';
 
  return (
    <html lang={locale} className={`${inter.variable} ${fraunces.variable}`}>
      <body className="font-sans antialiased text-[var(--black)] bg-[var(--bg)] min-h-screen">
        <NextIntlClientProvider messages={messages}>
          <SmoothScroll>
            <AppShell defaultCollapsed={sidebarCollapsed} projectCount={projects.length}>
              <main className="flex-1" id="top">
                {children}
              </main>
              <Footer />
            </AppShell>
          </SmoothScroll>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
