export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { filterSyllabusText } from "@/lib/filterSyllabusText";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;

// ✅ List of models to try in order of preference
const GEMINI_MODELS = [
  "gemini-2.5-flash-lite", // Most free daily requests
  "gemini-2.5-flash", 
  "gemini-2.5-pro"
];
async function callGemini(prompt: string): Promise<string> {
  for (const model of GEMINI_MODELS) {
    // Try v1 for stability first
    const apiEndpoint = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
    
    try {
      const res = await fetch(apiEndpoint, {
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

      // Log the specific reason it failed
      console.warn(`Model ${model} failed on v1:`, data?.error?.message);

      // If it's a 404, the model name might need v1beta (common for 2.0-flash-exp)
      if (res.status === 404 && model.includes("exp")) {
        const betaRes = await fetch(apiEndpoint.replace("/v1/", "/v1beta/"), {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        });
        const betaData = await betaRes.json();
        if (betaRes.ok) return betaData.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      }

    } catch (err) {
      console.error(`Fetch error for ${model}:`, err);
    }
  }

  throw new Error("StudyWise Error: No available Gemini models found for your Tier 1 key.");
}
export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json(
        { success: false, error: "No text provided" },
        { status: 400 }
      );
    }

    const filteredText = filterSyllabusText(text).slice(0, 12000);

    const prompt = `
Extract important exam-relevant topics from the syllabus below.
Rules:
- Output ONLY a JSON array of strings
- No explanations
- No markdown
- No extra text

Syllabus:
${filteredText}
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

    const topics = JSON.parse(match[0]);

    return NextResponse.json({ success: true, topics });
  } catch (error) {
    console.error("SERVER ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Server crashed" },
      { status: 500 }
    );
  }
}
