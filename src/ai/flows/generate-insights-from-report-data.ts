'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating insights and suggestions based on church report data.
 *
 * - generateInsights - A function that generates insights from report data.
 * - GenerateInsightsInput - The input type for the generateInsights function.
 * - GenerateInsightsOutput - The return type for the generateInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInsightsInputSchema = z.object({
  reportData: z.string().describe('JSON stringified array of report objects containing data about church services, attendance, visitor details, and program participation over time.'),
});
export type GenerateInsightsInput = z.infer<typeof GenerateInsightsInputSchema>;

const GenerateInsightsOutputSchema = z.object({
  insights: z.string().describe('A summary of insights and suggestions for improvement based on the provided report data.'),
});
export type GenerateInsightsOutput = z.infer<typeof GenerateInsightsOutputSchema>;

export async function generateInsights(input: GenerateInsightsInput): Promise<GenerateInsightsOutput> {
  return generateInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInsightsPrompt',
  input: {schema: GenerateInsightsInputSchema},
  output: {schema: GenerateInsightsOutputSchema},
  prompt: `You are an AI assistant designed to provide helpful insights and suggestions to church leaders based on historical service data.

You are provided with an array of report data, stringified as JSON, containing information about church services, attendance, visitor details, program participation, and other relevant metrics over time.

Your goal is to analyze this data and identify trends, patterns, and areas for potential improvement in the church's services and member engagement.

Based on your analysis, provide a concise summary of your key insights and offer specific, actionable suggestions that the church leaders can implement to enhance their services and better serve their community.

Here is the report data:

{{reportData}}`,
});

const generateInsightsFlow = ai.defineFlow(
  {
    name: 'generateInsightsFlow',
    inputSchema: GenerateInsightsInputSchema,
    outputSchema: GenerateInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
