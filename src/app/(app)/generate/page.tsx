'use client';
import dynamic from 'next/dynamic';

const WorksheetGenerator = dynamic(
  () => import('@/components/app/worksheet-generator').then(mod => mod.WorksheetGenerator),
  { ssr: false }
);

export default function GeneratePage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold font-headline">Worksheet Generator</h1>
        <p className="text-muted-foreground">
          Create a new ESL worksheet using an AI prompt.
        </p>
      </div>
      <WorksheetGenerator />
    </div>
  );
}
