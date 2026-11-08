import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'Student Nest — Everything a student needs, in one place',
  description: 'Everything a student needs, in one place. Complete academic productivity suite with 14 student tools, local offline storage, and no login required.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Student Nest',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'Student Nest — Everything a student needs, in one place',
    description: 'All-in-one student workspace: Timetable, Study Planner, CGPA Calculator, Notes, Pomodoro, Attendance, Exam Countdown and more.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Student Nest — Everything a student needs, in one place',
    description: 'All-in-one student workspace: Timetable, Study Planner, CGPA Calculator, Notes, Pomodoro, Attendance, Exam Countdown and more.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icon.svg" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white dark:bg-slate-950 dark:text-slate-100" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
