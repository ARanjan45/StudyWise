export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { filterSyllabusText } from "@/lib/filterSyllabusText";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json(
        { success: false, error: "No text provided" },
        { status: 400 }
      );
    }

    const filteredText = filterSyllabusText(text);

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const prompt = `
You are an academic assistant.

From the syllabus text below, extract only important exam-relevant topics.

Return the result strictly as a JSON array of strings.

Do not explain anything.
Do not add extra text.

Syllabus:
${filteredText}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rawText = response.text();

    // Attempt to parse JSON safely
    const topics = JSON.parse(rawText);

    return NextResponse.json({
      success: true,
      topics,
    });

  } catch (error) {
    console.error("GEMINI ERROR:", error);

    return NextResponse.json(
      { success: false, error: "AI generation failed" },
      { status: 500 }
    );
  }
}