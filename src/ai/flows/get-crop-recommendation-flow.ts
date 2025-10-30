
'use server';

/**
 * @fileOverview Provides crop recommendations based on geographical location.
 *
 * - getCropRecommendation - A function that returns crop recommendations.
 * - GetCropRecommendationInput - The input type for the function.
 * - GetCropRecommendationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetCropRecommendationInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type GetCropRecommendationInput = z.infer<typeof GetCropRecommendationInputSchema>;

const RecommendedCropSchema = z.object({
    name: z.string().describe("The name of the recommended crop."),
    reason: z.string().describe("The reason why this crop is recommended for the given location."),
    estimatedYield: z.string().describe("Estimated yield for the crop in the given location."),
});

const GetCropRecommendationOutputSchema = z.object({
  recommendations: z.array(RecommendedCropSchema).describe("An array of crop recommendations."),
});
export type GetCropRecommendationOutput = z.infer<typeof GetCropRecommendationOutputSchema>;

export async function getCropRecommendation(input: GetCropRecommendationInput): Promise<GetCropRecommendationOutput> {
  return getCropRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCropRecommendationPrompt',
  input: {schema: GetCropRecommendationInputSchema},
  output: {schema: GetCropRecommendationOutputSchema},
  prompt: `You are an expert agricultural advisor. Based on the provided geographical coordinates (Latitude: {{{latitude}}}, Longitude: {{{longitude}}}), analyze the local climate, soil type, and other relevant environmental factors to recommend suitable crops.

Provide a list of 3-5 crop recommendations. For each crop, provide a clear reason for the recommendation and an estimated potential yield.
`,
});

const getCropRecommendationFlow = ai.defineFlow(
  {
    name: 'getCropRecommendationFlow',
    inputSchema: GetCropRecommendationInputSchema,
    outputSchema: GetCropRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
