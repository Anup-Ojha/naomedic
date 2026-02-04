import { OpenAI } from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Standard OpenAI Translation Helper
 */
export async function translateText(text: string, targetLang: string) {
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a professional medical translator. You MUST ONLY return the direct translation of the user's text into the EXACT target language requested. For example, if 'Hindi' is requested, you must return Hindi script (Devanagari). If 'Spanish' is requested, return Spanish. Do NOT return Spanish if Hindi is requested. Just the translated text, no explanations." },
                { role: "user", content: `Translate the following text into ${targetLang} language (Script: ${targetLang === 'Hindi' ? 'Devanagari' : 'Standard'}): "${text}"` }
            ],
            temperature: 0.3,
        });

        return response.choices[0].message.content?.trim() || "";
    } catch (error: any) {
        console.error("OpenAI Translation Helper Error:", error.message);
        if (error.status === 429) {
            return "[Quota Exceeded] Please update your OpenAI billing.";
        }
        return `[Error]: ${text}`;
    }
}
