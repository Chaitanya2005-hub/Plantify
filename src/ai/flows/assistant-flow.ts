'use server';
/**
 * @fileOverview A conversational AI assistant for the CropWise app.
 *
 * - assistant - A function that handles the conversational chat.
 * - assistantFlow - The Genkit flow that powers the assistant.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {mockFieldData} from '@/lib/data';
import {history as checkupHistory} from '@/lib/data'; // In a real app, this would be a database call.

// Define a tool for the AI to get field data
const getFieldDataTool = ai.defineTool(
  {
    name: 'getFieldData',
    description: 'Get information about the user\'s fields, such as crop type, soil conditions, and location.',
    outputSchema: z.any(),
  },
  async () => {
    return mockFieldData;
  }
);

// Define a tool for the AI to get checkup history
const getCheckupHistoryTool = ai.defineTool(
  {
    name: 'getCheckupHistory',
    description: 'Get the history of crop health checkups, including dates, diseases detected, and overall status.',
    outputSchema: z.any(),
  },
  async () => {
    // In a real app, we might want to fetch this from localStorage or a database
    // For now, we'll use the mock data.
    return checkupHistory;
  }
);

export const assistantFlow = ai.defineFlow(
  {
    name: 'assistantFlow',
    inputSchema: z.string(),
    outputSchema: z.string(),
  },
  async (prompt, streamingCallback) => {
    const llmResponse = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-2.5-flash',
      tools: [getFieldDataTool, getCheckupHistoryTool],
      system: `You are an expert agricultural AI assistant for the CropWise application.
      Your goal is to help the user understand their farm data and provide actionable advice.
      Use the available tools to answer questions about their field data and checkup history.
      Keep your answers concise and helpful.
      If you don't know the answer, say that you don't have enough information.
      `,
    });

    return llmResponse.text;
  }
);

export async function assistant(prompt: string) {
  return assistantFlow(prompt);
}
