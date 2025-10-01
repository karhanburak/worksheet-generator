import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-primary"
      {...props}
    >
      <path d="M4 7V5.266a2 2 0 0 1 .94-1.697l6-3.464a2 2 0 0 1 2.12 0l6 3.464A2 2 0 0 1 20 5.266V7" />
      <path d="M4 12v- üretim" />
      <path d="M20 7v5" />
      <path d="M12 22v-8" />
      <path d="M6 12v-2" />
      <path d="M18 12v-2" />
      <path d="M12 14l-4-2" />
      <path d="M12 14l4-2" />
      <path d="m4.5 10.5 7.5 4 7.5-4" />
      <path d="M12 22l-4-2" />
      <path d="M12 22l4-2" />
    </svg>
  );
}
