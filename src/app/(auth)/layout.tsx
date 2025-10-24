import type React from 'react';
import { LandingHeader } from '@/components/layout/landing-header';
import { LandingFooter } from '@/components/layout/landing-footer';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <LandingHeader />
      <main className="flex-grow">
        <div className="flex min-h-full w-full items-center justify-center bg-background p-4">
          {children}
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
