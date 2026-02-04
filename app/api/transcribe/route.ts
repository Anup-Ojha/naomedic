import { OpenAI } from "openai";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/simple-auth";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request: Request) {
    try {
        const user = await getSessionUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        // Convert the File to a Buffer for OpenAI
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Call OpenAI Whisper for transcription
        // We use a temporary filename with a supported extension
        const transcription = await openai.audio.transcriptions.create({
            file: await OpenAI.toFile(buffer, "audio.webm"),
            model: "whisper-1",
            response_format: "json",
        });

        return NextResponse.json({
            status: "success",
            text: transcription.text
        });
    } catch (err: any) {
        console.error("Transcription error:", err);
        return NextResponse.json({
            error: err.message || "Transcription failed",
            status: "error"
        }, { status: 500 });
    }
}
