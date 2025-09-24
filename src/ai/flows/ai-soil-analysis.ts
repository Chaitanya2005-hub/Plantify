// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview Provides a summary of soil analysis results, explaining key soil properties and their impact on crop health.
 *
 * - aiSoilAnalysis - A function that provides the soil analysis summary.
 * - AiSoilAnalysisInput - The input type for the aiSoilAnalysis function.
 * - AiSoilAnalysisOutput - The return type for the aiSoilAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiSoilAnalysisInputSchema = z.object({
  pH: z.string().describe('The pH level of the soil.'),
  nutrients: z.string().describe('The levels of essential nutrients in the soil (e.g., nitrogen, phosphorus, potassium).'),
  moisture: z.string().describe('The moisture content of the soil.'),
  cropType: z.string().describe('The type of crop being grown in the soil.'),
});
export type AiSoilAnalysisInput = z.infer<typeof AiSoilAnalysisInputSchema>;

const AiSoilAnalysisOutputSchema = z.object({
  summary: z.string().describe('A summary of the soil analysis results, including the key soil properties and their impact on crop health.'),
});
export type AiSoilAnalysisOutput = z.infer<typeof AiSoilAnalysisOutputSchema>;

export async function aiSoilAnalysis(input: AiSoilAnalysisInput): Promise<AiSoilAnalysisOutput> {
  return aiSoilAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiSoilAnalysisPrompt',
  input: {schema: AiSoilAnalysisInputSchema},
  output: {schema: AiSoilAnalysisOutputSchema},
  prompt: `You are an expert in soil science and agriculture. Provide a summary of the soil analysis results, explaining the key soil properties and their impact on crop health. Consider the specific crop type when providing your analysis.\n\nSoil pH: {{{pH}}}\nNutrient Levels: {{{nutrients}}}\nMoisture Content: {{{moisture}}}\nCrop Type: {{{cropType}}}\n\nSummary:`,
});

const aiSoilAnalysisFlow = ai.defineFlow(
  {
    name: 'aiSoilAnalysisFlow',
    inputSchema: AiSoilAnalysisInputSchema,
    outputSchema: AiSoilAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
