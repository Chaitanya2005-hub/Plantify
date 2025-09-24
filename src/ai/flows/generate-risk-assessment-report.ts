// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview Generates a report summarizing potential risks to crops and recommended actions, including severity levels and specific issues detected.
 *
 * - generateRiskAssessmentReport - A function that generates the risk assessment report.
 * - GenerateRiskAssessmentReportInput - The input type for the generateRiskAssessmentReport function.
 * - GenerateRiskAssessmentReportOutput - The return type for the generateRiskAssessmentReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRiskAssessmentReportInputSchema = z.object({
  cropType: z.string().describe('The type of crop being assessed.'),
  fieldConditions: z.string().describe('A description of the current field conditions, including soil health, temperature, and water levels.'),
  leafAnalysisResults: z.string().describe('Results from the leaf analysis, including any diseases or pests detected.'),
  historicalData: z.string().describe('Historical data on crop health and soil conditions for the field.'),
  location: z.string().describe('The geographical location of the field.'),
});
export type GenerateRiskAssessmentReportInput = z.infer<typeof GenerateRiskAssessmentReportInputSchema>;

const GenerateRiskAssessmentReportOutputSchema = z.object({
  report: z.string().describe('A report summarizing potential risks to the crops, including specific issues detected, severity levels, and recommended actions.'),
});
export type GenerateRiskAssessmentReportOutput = z.infer<typeof GenerateRiskAssessmentReportOutputSchema>;

export async function generateRiskAssessmentReport(input: GenerateRiskAssessmentReportInput): Promise<GenerateRiskAssessmentReportOutput> {
  return generateRiskAssessmentReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRiskAssessmentReportPrompt',
  input: {schema: GenerateRiskAssessmentReportInputSchema},
  output: {schema: GenerateRiskAssessmentReportOutputSchema},
  prompt: `You are an expert agricultural advisor. You will generate a report summarizing potential risks to crops and recommended actions based on the provided data. The report should include specific issues detected (e.g., nutrient deficiencies, pest infestations), severity levels (e.g., low, medium, high), and recommended actions to address these issues.

Crop Type: {{{cropType}}}
Field Conditions: {{{fieldConditions}}}
Leaf Analysis Results: {{{leafAnalysisResults}}}
Historical Data: {{{historicalData}}}
Location: {{{location}}}

Generate a comprehensive risk assessment report, including potential risks, specific issues detected, severity levels, recommended actions, and relevant insights.`,}
);

const generateRiskAssessmentReportFlow = ai.defineFlow(
  {
    name: 'generateRiskAssessmentReportFlow',
    inputSchema: GenerateRiskAssessmentReportInputSchema,
    outputSchema: GenerateRiskAssessmentReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
