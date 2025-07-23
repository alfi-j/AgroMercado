'use server';
/**
 * @fileOverview A flow for generating a growing guide for a given crop.
 * - generateGuide - A function that handles the guide generation process.
 * - GenerateGuideInput - The input type for the generateGuide function.
 * - GenerateGuideOutput - The return type for the generateGuide function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateGuideInputSchema = z.object({
  cropName: z.string().describe('The name of the crop for which to generate a growing guide.'),
});
export type GenerateGuideInput = z.infer<typeof GenerateGuideInputSchema>;

const GenerateGuideOutputSchema = z.object({
  guide: z.string().describe('A step-by-step guide for growing the specified crop.'),
});
export type GenerateGuideOutput = z.infer<typeof GenerateGuideOutputSchema>;


const prompt = ai.definePrompt({
  name: 'generateGuidePrompt',
  input: { schema: GenerateGuideInputSchema },
  output: { schema: GenerateGuideOutputSchema },
  prompt: `You are an expert agronomist. Generate a concise, step-by-step growing guide for {{{cropName}}}. 
  The guide should be practical for a small-scale farmer. 
  Format the output as a single string with steps separated by newline characters.
  For example:
  "1. Land Preparation: Clear the land of weeds and till the soil...
  2. Planting: Plant seeds 2cm deep...
  3. etc..."
  `,
});

const generateGuideFlow = ai.defineFlow(
  {
    name: 'generateGuideFlow',
    inputSchema: GenerateGuideInputSchema,
    outputSchema: GenerateGuideOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function generateGuide(input: GenerateGuideInput): Promise<GenerateGuideOutput> {
    return generateGuideFlow(input);
}
