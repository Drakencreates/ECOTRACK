import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'EcoTrack — Measure Your Impact. Make Every Action Count.',
  description:
    'Personal carbon footprint assessment platform with transparent emission factors, interactive reduction simulator, and actionable sustainability recommendations.',
  openGraph: {
    title: 'EcoTrack — Measure Your Impact. Make Every Action Count.',
    description:
      'Estimate your personal carbon emissions across transportation, household electricity, and daily lifestyle habits with documented methodology.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EcoTrack — Personal Carbon Footprint Platform',
    description:
      'Transparent carbon footprint assessment, scenario simulator, and practical reduction recommendations.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="min-h-screen bg-[#F7F8F3] text-[#202820] antialiased selection:bg-[#DDF3E5] selection:text-[#123B2A]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
