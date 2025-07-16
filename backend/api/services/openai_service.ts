import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type MessageRole = 'system' | 'user' | 'assistant';

/**
 * A simple function to get a response from GPT-4o-mini.
 * Will return null if there is an error.
 * @param prompt The user's prompt or an array of [role, content] tuples.
 * @returns The response from the model.
 */
export async function getGptResponse(prompt: string | Array<[MessageRole, string]>): Promise<string | null> {
  if(typeof prompt === "string") {
    try {
      const completion = await openai.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'gpt-4.1-mini',
      });

      return completion.choices[0]?.message?.content || null;
    } catch (error) {
      console.error('Error getting response from OpenAI:', error);
      return null;
    }
  }
  else {
    try {
      // convert tuple to messages where first entry is role, and second is content:
      const messages = prompt.map(([role, content]) => ({ 
        role: role as MessageRole, 
        content: content 
      }));

      const completion = await openai.chat.completions.create({
        messages: messages,
        model: 'gpt-4.1-mini',
      });

      return completion.choices[0]?.message?.content || null;
    } catch (error) {
      console.error('Error getting response from OpenAI:', error);
      return null;
    }
  }
} 