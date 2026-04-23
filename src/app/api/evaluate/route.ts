import { NextResponse } from "next/server";
import { evaluateTranscript } from "@/lib/evaluate";
import type { Question, Turn } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { question, turns } = body as { question: Question; turns: Turn[] };

    if (!question || !Array.isArray(turns) || turns.length === 0) {
      return NextResponse.json(
        { error: "Missing question or turns." },
        { status: 400 },
      );
    }

    const evaluation = await evaluateTranscript(question, turns);
    return NextResponse.json(evaluation);
  } catch (error) {
    console.error("Evaluate error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate transcript. Please try again." },
      { status: 500 },
    );
  }
}
