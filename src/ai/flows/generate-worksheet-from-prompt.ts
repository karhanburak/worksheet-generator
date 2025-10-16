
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
  prompt: `You are an expert ESL worksheet generator. Generate a well-formatted and structured ESL worksheet in plain text based on the following prompt:\n\nPrompt: {{{prompt}}}\n\nThe worksheet should include a variety of exercises relevant to the prompt, such as grammar exercises, vocabulary exercises, and reading comprehension exercises. If the prompt suggests it, include an answer key at the end.\n\n**Formatting Rules:**\n1. The main title of the worksheet must be on the first line, in bold, and in all uppercase letters (e.g., **GRAMMAR WORKSHEET: PAST SIMPLE**).\n2. All section titles must be in bold and in all uppercase letters (e.g., **SECTION 1: VOCABULARY**).\n3. Each exercise must start with a letter (e.g., A., B., C.) and the instruction line must be bold (e.g., **Fill in the blanks with the correct form of the verb.**).\n4. To make text bold, you must enclose it in double asterisks (\`**\`). For example: \`**This is bold text**\`\n5. Student-facing content, such as questions, sentences for completion, and reading passages, must be in plain text (not bold).\n6. Each section must be separated by two blank lines.\n7. Each exercise must be separated by a single blank line.\n8. Do not use \`\n\` or other escape characters for line breaks. Use actual line breaks in the output.\n9. The worksheet must be clean, well-organized, and easy to read.\n`,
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
