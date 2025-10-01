
'use server';

import {
  generateWorksheetFromPrompt
} from '@/ai/flows/generate-worksheet-from-prompt';
import { generateAnswerKey } from '@/ai/flows/generate-answer-key';
import { z } from 'zod';

const worksheetSchema = z.object({
  prompt: z.string().min(10, "Prompt must be at least 10 characters long."),
});

type WorksheetState = {
  worksheet?: string;
  answerKey?: string;
  error?: string | null;
  errors?: {
    prompt?: string[];
  } | null;
}

export async function generateWorksheetAction(prevState: WorksheetState | undefined, formData: FormData): Promise<WorksheetState> {
  const validatedFields = worksheetSchema.safeParse({
    prompt: formData.get('prompt'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const prompt = validatedFields.data.prompt;

  try {
    const { worksheet } = await generateWorksheetFromPrompt({ prompt });
    const { answerKey } = await generateAnswerKey({
      worksheetPrompt: prompt,
      worksheetContent: worksheet,
    });
    
    return { worksheet, answerKey, error: null, errors: null };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate worksheet. Please try again.' };
  }
}
