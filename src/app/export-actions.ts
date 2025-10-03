'use server';

import htmlToDocx from 'html-to-docx';

export async function exportToDocx(htmlContent: string): Promise<Buffer> {
  const fileBuffer = await htmlToDocx(htmlContent, undefined, {
    font: 'Calibri',
    fontSize: 22,
  });

  return fileBuffer as Buffer;
}
