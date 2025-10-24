import Link from 'next/link';
import { Logo } from '@/components/icons';

export function LandingFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto flex flex-col items-center justify-between gap-6 px-4 py-8 sm:flex-row">
        <div className="flex items-center gap-2">
          <Logo />
          <p className="font-headline text-lg font-bold">WorksheetAI</p>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} WorksheetAI. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <Link
            href="#"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Terms of Service
          </Link>
          <Link
            href="#"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
