
'use server';
/**
 * @fileOverview An AI flow to get agricultural insights based on the moon phase.
 *
 * - getMoonInsight - A function that returns a short agricultural tip.
 * - MoonInsightInput - The input type for the getMoonInsight function.
 * - MoonInsightOutput - The return type for the getMoonInsight function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const MoonInsightInputSchema = z.object({
  phase: z.string().describe('The phase of the moon (e.g., "New Moon", "First Quarter").'),
  language: z.string().describe('The language for the output (e.g., "en", "es").'),
});
export type MoonInsightInput = z.infer<typeof MoonInsightInputSchema>;

const MoonInsightOutputSchema = z.object({
    insight: z.string().describe('A short, actionable agricultural insight based on the moon phase. Max 15 words.')
});
export type MoonInsightOutput = z.infer<typeof MoonInsightOutputSchema>;


export async function getMoonInsight(input: MoonInsightInput): Promise<MoonInsightOutput> {
  return getMoonInsightFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getMoonInsightPrompt',
  input: { schema: MoonInsightInputSchema },
  output: { schema: MoonInsightOutputSchema },
  prompt: `
    You are an agricultural expert specializing in lunar farming. 
    Based on the moon phase provided, give a very short, actionable tip for farmers.
    The response should be in the requested language: {{{language}}}.
    
    Moon Phase: {{{phase}}}
    
    Example for 'Full Moon' in English: "Excellent time for planting seeds and transplanting. High moisture helps germination."
    Example for 'Luna Nueva' in Spanish: "Ideal para la siembra de cultivos de raíz y para la poda de árboles."
    
    Keep the insight concise and to the point (max 15 words).
    `,
});

const getMoonInsightFlow = ai.defineFlow(
  {
    name: 'getMoonInsightFlow',
    inputSchema: MoonInsightInputSchema,
    outputSchema: MoonInsightOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
