'use server';

import htmlToDocx from 'html-to-docx';

export async function exportToDocx(htmlContent: string): Promise<Buffer> {
  const fileBuffer = await htmlToDocx(htmlContent, undefined, {
    font: 'Helvetica',
    fontSize: 22, // 11pt * 2
  });

  return fileBuffer as Buffer;
}
