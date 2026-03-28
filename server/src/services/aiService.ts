import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'dummy_key',
});

interface AIResponse {
  answer: string;
  insights: string[];
}

export class AIService {
  /**
   * Generates a natural language response and insights based on the provided dataset and query.
   */
  static async answerQuery(query: string, dataSummary: any): Promise<AIResponse> {
    if (!process.env.GROQ_API_KEY) {
      console.warn('Groq API Key is missing. Returning fallback response.');
      return {
        answer: "I am unable to process this query because the Groq API key is missing.",
        insights: ["Please configure GROQ_API_KEY in the environment."]
      };
    }

    try {
      const systemPrompt = `
You are an expert AI business analyst. You are provided with a summary of business data and a user query.
Your goal is to answer the query accurately and concisely based on the data.
You must also provide 2-3 key business insights extracted from the data summary.

Return the result STRICTLY as a JSON object matching this schema without any markdown formatting:
{
  "answer": "String answering the user's query.",
  "insights": ["String insight 1", "String insight 2", "String insight 3"]
}
Do not return any conversational text, ONLY valid JSON.
`;

      const userPrompt = `
Data Summary:
${JSON.stringify(dataSummary, null, 2)}

User Query:
"${query}"
`;

      const response = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1024,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.2,
      });

      const content = response.choices[0]?.message?.content || '';
      if (!content) {
        throw new Error("No content received from AI API.");
      }

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      
      return {
        answer: parsed.answer || "No complete answer generated.",
        insights: parsed.insights || []
      };
    } catch (error) {
      console.error('Error generating AI response:', error);
      throw new Error(`Failed to generate AI insights: ${(error as Error).message}`);
    }
  }
}
