// src/ai/flows/generate-worksheet-from-prompt.ts
'use server';

/**
 * @fileOverview Generates an ESL worksheet from a user prompt.
 *
 * - generateWorksheetFromPrompt - A function that generates an ESL worksheet based on a prompt.
 * - GenerateWorksheetFromPromptInput - The input type for the generateWorksheetFromPrompt function.
 * - GenerateWorksheetFromPromptOutput - The return type for the generateWorksheetFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWorksheetFromPromptInputSchema = z.object({
  prompt: z.string().describe('The prompt for generating the ESL worksheet.'),
});
export type GenerateWorksheetFromPromptInput = z.infer<typeof GenerateWorksheetFromPromptInputSchema>;

const GenerateWorksheetFromPromptOutputSchema = z.object({
  worksheet: z.string().describe('The generated ESL worksheet content.'),
});
export type GenerateWorksheetFromPromptOutput = z.infer<typeof GenerateWorksheetFromPromptOutputSchema>;

export async function generateWorksheetFromPrompt(input: GenerateWorksheetFromPromptInput): Promise<GenerateWorksheetFromPromptOutput> {
  return generateWorksheetFromPromptFlow(input);
}

const generateWorksheetPrompt = ai.definePrompt({
  name: 'generateWorksheetPrompt',
  input: {schema: GenerateWorksheetFromPromptInputSchema},
  output: {schema: GenerateWorksheetFromPromptOutputSchema},
  prompt: `You are an expert ESL worksheet generator. Generate a well-formatted and structured ESL worksheet in plain text based on the following prompt:\n\nPrompt: {{{prompt}}}\n\nThe worksheet should include a variety of exercises relevant to the prompt, such as grammar exercises, vocabulary exercises, and reading comprehension exercises. If the prompt suggests it, include an answer key at the end.
`,
});

const generateWorksheetFromPromptFlow = ai.defineFlow(
  {
    name: 'generateWorksheetFromPromptFlow',
    inputSchema: GenerateWorksheetFromPromptInputSchema,
    outputSchema: GenerateWorksheetFromPromptOutputSchema,
  },
  async input => {
    const {output} = await generateWorksheetPrompt(input);
    return output!;
  }
);
