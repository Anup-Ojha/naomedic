import { NextResponse } from "next/server";
import { translateText } from "@/lib/translation";

export async function POST(req: Request) {
    try {
        const { text, targetLang } = await req.json();
        if (!text || !targetLang) return NextResponse.json({ error: "Missing data" }, { status: 400 });

        const translatedText = await translateText(text, targetLang);

        return NextResponse.json({ translatedText });
    } catch (err: any) {
        console.error("Translation API Route Error:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
