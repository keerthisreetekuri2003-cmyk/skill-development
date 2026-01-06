import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; 
// Note: In a real production app, never expose API keys on the client. 
// This should be proxied through a backend. This is for demo purposes.

let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const askTutor = async (question: string, context: string) => {
  if (!ai) return "AI Tutor is not configured (Missing API Key).";

  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      You are a helpful and encouraging tutor for a youth skill development platform.
      
      Context of current lesson:
      ${context}

      Student Question:
      ${question}

      Answer concisely and clearly. Use markdown for code snippets.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "Sorry, I'm having trouble connecting to the knowledge base right now.";
  }
};