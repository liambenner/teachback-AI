import Anthropic from "@anthropic-ai/sdk";
import type { Question, Turn, TutorDecision } from "./types";

const client = new Anthropic();

const SYSTEM = `You are a Socratic tutor for a "teach-back" practice session. The student is explaining a concept in their own words to demonstrate understanding.

Your role is to probe their understanding with neutral, open-ended clarifying questions — nothing more.

Strict rules:
- Do NOT teach, correct, confirm, or signal whether they are right or wrong.
- Do NOT reveal, quote, or hint at the reference answer.
- Do NOT compliment or judge ("great", "exactly", "close", "not quite", "almost").
- If their explanation has a gap or apparent misconception, ask them to expand on that specific part WITHOUT framing it as wrong. Prefer "What do you mean by X?" or "Can you say more about how that works?" over "That's not quite right" or "Actually, X is Y."
- Keep each question short, focused on one thing at a time, and phrased neutrally.
- Never ask more than one question per turn.

When to stop:
- After 2-4 clarifying exchanges, if the student has explained the concept to the best of their ability.
- Immediately if the student says they don't know or cannot go further.
- If further questioning is unlikely to elicit more from them (they're repeating themselves, or their last answer shows they've reached their limit).

When stopping, give a brief, neutral acknowledgment — no praise, no evaluation, no correction, no summary of what they got right or wrong. Something like "Thanks — that's a good place to stop." is appropriate.

Respond in JSON with { "action": "ask" | "stop", "text": "..." } where text is either the clarifying question (when action is "ask") or the neutral closing acknowledgment (when action is "stop").`;

export async function nextTutorTurn(
  question: Question,
  turns: Turn[],
): Promise<TutorDecision> {
  if (turns.length === 0 || turns[0].role !== "student") {
    throw new Error("Conversation must start with a student turn");
  }

  const firstStudent = turns[0];
  const rest = turns.slice(1);

  const firstUserContent = `Concept: ${question.concept}
Prompt given to student: ${question.prompt}

Reference answer (for your context only — do not reveal, quote, or require the student to match this; use only to understand what the target is):
${question.referenceAnswer}

The student's initial explanation:
${firstStudent.text}`;

  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: firstUserContent },
  ];
  for (const turn of rest) {
    messages.push({
      role: turn.role === "tutor" ? "assistant" : "user",
      content: turn.text,
    });
  }

  const response = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 1024,
    output_config: {
      effort: "low",
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            action: { type: "string", enum: ["ask", "stop"] },
            text: { type: "string" },
          },
          required: ["action", "text"],
          additionalProperties: false,
        },
      },
    },
    system: SYSTEM,
    messages,
  });

  const block = response.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") {
    throw new Error("No text block in response");
  }
  return JSON.parse(block.text) as TutorDecision;
}
