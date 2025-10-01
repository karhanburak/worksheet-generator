'use server';

/**
 * @fileOverview AI flow to generate an answer key for a worksheet based on the context of the prompt.
 *
 * - generateAnswerKey - A function that generates an answer key for a given worksheet prompt.
 * - GenerateAnswerKeyInput - The input type for the generateAnswerKey function.
 * - GenerateAnswerKeyOutput - The return type for the generateAnswerKey function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAnswerKeyInputSchema = z.object({
  worksheetPrompt: z
    .string()
    .describe(
      'The prompt used to generate the worksheet, providing context for creating the answer key.'
    ),
  worksheetContent: z
    .string()
    .describe('The content of the generated worksheet to create an answer key for.'),
});
export type GenerateAnswerKeyInput = z.infer<typeof GenerateAnswerKeyInputSchema>;

const GenerateAnswerKeyOutputSchema = z.object({
  answerKey: z
    .string()
    .describe('The generated answer key for the worksheet, if applicable.'),
});
export type GenerateAnswerKeyOutput = z.infer<typeof GenerateAnswerKeyOutputSchema>;

export async function generateAnswerKey(
  input: GenerateAnswerKeyInput
): Promise<GenerateAnswerKeyOutput> {
  return generateAnswerKeyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAnswerKeyPrompt',
  input: {schema: GenerateAnswerKeyInputSchema},
  output: {schema: GenerateAnswerKeyOutputSchema},
  prompt: `You are an expert ESL worksheet generator. Your task is to determine if an answer key is required based on the worksheet content and generate the answer key if it is. If no answer key is required, return an empty string.

Worksheet Prompt: {{{worksheetPrompt}}}

Worksheet Content: {{{worksheetContent}}}

Answer Key: `,
});

const generateAnswerKeyFlow = ai.defineFlow(
  {
    name: 'generateAnswerKeyFlow',
    inputSchema: GenerateAnswerKeyInputSchema,
    outputSchema: GenerateAnswerKeyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
