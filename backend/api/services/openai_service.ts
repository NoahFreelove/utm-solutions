import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * A simple function to get a response from GPT-4o-mini.
 * Will return null if there is an error.
 * @param prompt The user's prompt.
 * @returns The response from the model.
 */
export async function getGptResponse(prompt: string): Promise<string | null> {
  try {
    const completion = await openai.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'gpt-4o-mini',
    });

    return completion.choices[0]?.message?.content;
  } catch (error) {
    console.error('Error getting response from OpenAI:', error);
    return null;
  }
} 