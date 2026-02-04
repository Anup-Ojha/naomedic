/**
 * AI Summarization Service
 * Strictly using OpenAI GPT-4o-mini
 */
import { OpenAI } from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface Message {
  sender_role: string
  original_text: string
}

export async function generateMedicalSummary(messages: Message[]) {
  const textContent = messages
    .map((m) => `${m.sender_role.toUpperCase()}: ${m.original_text}`)
    .join('\n')

  if (!textContent || textContent.length < 5) {
    return {
      summary: "Not enough conversation history.",
      highlights: { symptoms: [], diagnosis: [], medications: [], follow_ups: [] }
    };
  }

  const systemPrompt = `You are a professional medical assistant. Analyze the conversation and return a JSON object with: 
    "summary" (one paragraph), 
    "highlights" containing "symptoms", "diagnosis", "medications", and "follow_ups" as string arrays.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: textContent }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });
    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (oaErr: any) {
    console.error("Summary OpenAI Error:", oaErr.message);
    if (oaErr.status === 429) {
      return {
        summary: "OpenAI Quota Exceeded. Please check your billing at platform.openai.com.",
        highlights: { symptoms: ["Quota Error"], diagnosis: [], medications: [], follow_ups: [] }
      };
    }
    return {
      summary: "AI Service temporarily unavailable.",
      highlights: { symptoms: ["Service Error"], diagnosis: [], medications: [], follow_ups: [] }
    };
  }
}
