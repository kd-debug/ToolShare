'use server';

/**
 * @fileOverview A tool listing feedback AI agent.
 *
 * - getToolListingFeedback - A function that handles the tool listing feedback process.
 * - GetToolListingFeedbackInput - The input type for the getToolListingFeedback function.
 * - GetToolListingFeedbackOutput - The return type for the getToolListingFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetToolListingFeedbackInputSchema = z.object({
  toolDescription: z.string().describe('The description of the tool listing.'),
  rentalDates: z.string().describe('The rental dates for the tool.'),
  borrowerFeedback: z.string().describe('The feedback from borrowers who have rented the tool.'),
});
export type GetToolListingFeedbackInput = z.infer<typeof GetToolListingFeedbackInputSchema>;

const GetToolListingFeedbackOutputSchema = z.object({
  suggestions: z.string().describe('AI-powered suggestions on how to improve the tool listing.'),
});
export type GetToolListingFeedbackOutput = z.infer<typeof GetToolListingFeedbackOutputSchema>;

export async function getToolListingFeedback(input: GetToolListingFeedbackInput): Promise<GetToolListingFeedbackOutput> {
  return getToolListingFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getToolListingFeedbackPrompt',
  input: {schema: GetToolListingFeedbackInputSchema},
  output: {schema: GetToolListingFeedbackOutputSchema},
  prompt: `You are an AI assistant that provides suggestions on how to improve a tool listing based on borrower feedback and rental dates.

  Tool Description: {{{toolDescription}}}
  Rental Dates: {{{rentalDates}}}
  Borrower Feedback: {{{borrowerFeedback}}}

  Provide suggestions on how to improve the tool listing description, rental price, and availability to increase the likelihood of the tool being rented. Focus on concrete, actionable advice.
  Be concise.`,
});

const getToolListingFeedbackFlow = ai.defineFlow(
  {
    name: 'getToolListingFeedbackFlow',
    inputSchema: GetToolListingFeedbackInputSchema,
    outputSchema: GetToolListingFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
