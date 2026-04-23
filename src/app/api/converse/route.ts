import { NextResponse } from "next/server";
import { nextTutorTurn } from "@/lib/converse";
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

    const decision = await nextTutorTurn(question, turns);
    return NextResponse.json(decision);
  } catch (error) {
    console.error("Converse error:", error);
    return NextResponse.json(
      { error: "Failed to continue conversation. Please try again." },
      { status: 500 },
    );
  }
}
