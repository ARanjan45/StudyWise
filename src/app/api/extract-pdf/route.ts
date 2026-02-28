export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json(
        { success: false, error: "No URL provided" },
        { status: 400 }
      );
    }

    // Fetch PDF from Firebase Storage
    const response = await fetch(url);

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Failed to fetch PDF" },
        { status: 400 }
      );
    }

    const arrayBuffer = await response.arrayBuffer();

    // Extract text using unpdf
    const { text } = await extractText(new Uint8Array(arrayBuffer));

    const combinedText = Array.isArray(text)
      ? text.join("\n")
      : text;

    return NextResponse.json({
      success: true,
      text: combinedText,
    });

  } catch (error) {
    console.error("PDF EXTRACTION ERROR:", error);

    return NextResponse.json(
      { success: false, error: "Server crashed" },
      { status: 500 }
    );
  }
}