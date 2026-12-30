import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { CinematicPreloader } from '@/components/cinematic/preloader';
import { CustomCursor } from '@/components/cinematic/custom-cursor';
import './globals.css';

export const metadata: Metadata = {
  title: 'IRONCORE FITNESS — BEYOND LIMITS | Gym Management & WhatsApp Automation',
  description:
    'World-class futuristic gym management platform with role-based portals, personal training 3D diet tracking, WhatsApp Cloud API food photo submissions, and UPI billing.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-screen text-white flex flex-col selection:bg-violet-500 selection:text-white">
        <CinematicPreloader />
        <CustomCursor />
        {children}
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: '#12161f',
              border: '1px solid rgba(159, 18, 57,0.25)',
              color: '#f4f4f5',
            },
          }}
        />
      </body>
    </html>
  );
}
