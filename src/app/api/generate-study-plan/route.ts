export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;

// ✅ SAME ROBUST GEMINI CALLER YOU USED BEFORE
const GEMINI_MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
];

async function callGemini(prompt: string): Promise<string> {
  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${GEMINI_API_KEY}`;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      const data = await res.json();

      if (res.ok) {
        return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      }

      console.warn(`Model ${model} failed:`, data?.error?.message);
    } catch (err) {
      console.error(`Fetch error for ${model}:`, err);
    }
  }

  throw new Error("No available Gemini models");
}

export async function POST(req: NextRequest) {
  try {
    const { topics, examDate, hoursPerDay } = await req.json();

    if (!topics || !examDate || !hoursPerDay) {
      return NextResponse.json(
        { success: false, error: "Missing data" },
        { status: 400 }
      );
    }

    const prompt = `
You are a study planning assistant.

Create a realistic day-wise study plan.

Rules:
- Do not exceed ${hoursPerDay} hours per day
- Hard topics should be spread out
- Medium topics balanced
- Easy topics grouped when possible
- Output ONLY valid JSON
- No explanation
- No markdown

Format:
[
  { "date": "YYYY-MM-DD", "topic": "Topic Name", "hours": number }
]

Topics:
${JSON.stringify(topics)}

Exam Date: ${examDate}
`;

    const rawText = await callGemini(prompt);

    const match = rawText.match(/\[[\s\S]*\]/);
    if (!match) {
      console.error("INVALID AI RESPONSE:", rawText);
      return NextResponse.json(
        { success: false, error: "Invalid AI response" },
        { status: 500 }
      );
    }

    const studyPlan = JSON.parse(match[0]);

    return NextResponse.json({
      success: true,
      studyPlan,
    });
  } catch (error) {
    console.error("STUDY PLAN ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}