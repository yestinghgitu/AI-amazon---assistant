import Groq from 'groq-sdk';
import { db } from '../db';
import dotenv from 'dotenv';

dotenv.config();

const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set in environment variables');
  }
  return new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
};

export const aiService = {
  async askQuestion(question: string) {
    const groq = getGroqClient();
    const schema = await db.getLatestSchema();
    if (!schema) {
      throw new Error('No dataset uploaded yet. Please upload a CSV first.');
    }

    const systemPrompt = `
      You are an expert SQL assistant for a Business Intelligence platform.
      The data is stored in a SQLite table named 'records' with the following columns:
      - id (INTEGER)
      - upload_id (TEXT)
      - data (JSON) - This column contains the actual record features.
      - created_at (DATETIME)

      The 'data' JSON column contains the following keys (CSV columns): ${schema.join(', ')}.

      To query the JSON data, use the json_extract function:
      Example: SELECT json_extract(data, '$.column_name') FROM records ...

      User Question: "${question}"

      Tasks:
      1. Generate a valid SQLite SQL query to answer the question.
      2. Provide a brief natural language explanation of the answer.

      Return your response in exact JSON format:
      {
        "sql": "SELECT ...",
        "explanation": "I calculated this by..."
      }
      Do not include any formatting, markdown, or conversational text. Output ONLY valid JSON.
    `;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question }
      ],
      temperature: 0.2,
    });

    const content = response.choices[0]?.message?.content || '';
    if (!content) throw new Error('AI failed to generate a response');

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const result = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    
    // Execute the SQL
    const database = await db.getDb();
    const queryResults = await database.all(result.sql);

    return {
      answer: queryResults,
      explanation: result.explanation,
      sql: result.sql
    };
  },

  async detectColumns(headers: string[], data: any[]): Promise<any> {
    // FALLBACK IF API KEY IS NOT CONFIGURED
    if (!process.env.GROQ_API_KEY) {
      console.warn('⚠️ GROQ_API_KEY is missing, falling back to mock detection.');
      return this.mockDetectColumnsFallback(headers);
    }

    const sampleData = data.slice(0, 3);
    const systemPrompt = `
      You are an expert data analyst. 
      Your task is to identify which columns in the provided CSV headers correspond to the following business concepts:
      - revenue (total sales amount, e.g., "Sales", "Total", "Price")
      - orders (number of items/transactions, e.g., "Quantity", "Count", "Orders")
      - category (product/service category, e.g., "Product Category", "Type", "Segment")
      - date (transaction date/month, e.g., "Date", "Month", "Time")

      You will be provided with the headers and a sample of the data. 
      Return a JSON object mapping each concept to the exact column name from the CSV.
      Include a confidence score (0 to 1). If a concept is missing, return null for the columnName.

      Example Output format:
      {
        "mappings": {
          "revenue": { "columnName": "...", "confidence": 0.9 },
          "orders": { "columnName": "...", "confidence": 0.8 },
          "category": { "columnName": "...", "confidence": 0.9 },
          "date": { "columnName": null, "confidence": 0 }
        }
      }
      Do not include any formatting, markdown, or conversational text. Output ONLY valid JSON.
    `;
    
    const groq = getGroqClient();

    try {
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1024,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Headers: ${headers.join(', ')}\nSample Data: ${JSON.stringify(sampleData)}` }
        ],
        temperature: 0.2,
      });

      const content = response.choices[0]?.message?.content || '{}';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const mappings = JSON.parse(jsonMatch ? jsonMatch[0] : content).mappings;
      console.log('[aiService] Mappings detected:', JSON.stringify(mappings));
      return mappings;
    } catch (error) {
      console.error('Groq Error:', error);
      return this.mockDetectColumnsFallback(headers);
    }
  },

  mockDetectColumnsFallback(headers: string[]) {
    const mappings: any = {
      revenue: { columnName: null, confidence: 0 },
      orders: { columnName: null, confidence: 0 },
      category: { columnName: null, confidence: 0 },
      date: { columnName: null, confidence: 0 }
    };
    const lowerHeaders = headers.map(h => h.toLowerCase());
    const usedIndices = new Set<number>();
    
    // 1. Revenue (Prioritize 'sales', 'total', 'revenue', 'price')
    const revIdx = lowerHeaders.findIndex(h => 
      (h.includes('revenue') || h.includes('sales') || h.includes('price') || h.includes('total')) && 
      !h.includes('qty') && !h.includes('quantity') && !h.includes('count')
    );
    if (revIdx >= 0) {
      mappings.revenue = { columnName: headers[revIdx], confidence: 0.8 };
      usedIndices.add(revIdx);
    }

    // 2. Orders (Prioritize 'qty', 'quantity', 'count', 'units', 'orders')
    const ordIdx = lowerHeaders.findIndex((h, idx) => 
      (h.includes('order') || h.includes('qty') || h.includes('quantity') || h.includes('count') || h.includes('units')) && 
      !usedIndices.has(idx)
    );
    if (ordIdx >= 0) {
      mappings.orders = { columnName: headers[ordIdx], confidence: 0.8 };
      usedIndices.add(ordIdx);
    }

    // 3. Category
    const catIdx = lowerHeaders.findIndex((h, idx) => 
      (h.includes('category') || h.includes('type') || h.includes('segment') || h.includes('group')) && 
      !usedIndices.has(idx)
    );
    if (catIdx >= 0) {
      mappings.category = { columnName: headers[catIdx], confidence: 0.8 };
      usedIndices.add(catIdx);
    }

    // 4. Date
    const dateIdx = lowerHeaders.findIndex((h, idx) => 
      (h.includes('date') || h.includes('month') || h.includes('time') || h.includes('year')) && 
      !usedIndices.has(idx)
    );
    if (dateIdx >= 0) {
      mappings.date = { columnName: headers[dateIdx], confidence: 0.8 };
      usedIndices.add(dateIdx);
    }

    return mappings;
  }
};
