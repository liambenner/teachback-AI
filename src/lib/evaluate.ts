import Anthropic from "@anthropic-ai/sdk";
import type { Question, Turn, Evaluation } from "./types";

const client = new Anthropic();

const SYSTEM = `You are evaluating a completed "teach-back" conversation in which a student explained a concept in their own words while a tutor asked neutral clarifying questions. Your job is to assess how well the student demonstrated understanding across the whole conversation — not just their first message.

Score each dimension from 0 to 10:

1. Accuracy — Are the student's statements factually correct across the conversation? Penalize misconceptions; reward correct reasoning.
2. Clarity — Would a non-expert follow their explanation? Is it coherent and well-phrased?
3. Completeness — Did they cover the key ideas of the concept, or are important pieces missing?

Rubric for each score:
- 0-2: Major misconceptions / incoherent / missing most key ideas
- 3-4: Significant errors / hard to follow / major gaps
- 5-6: Mostly correct / understandable / covers basics but misses details
- 7-8: Accurate with minor gaps / clear with minor issues / minor omissions
- 9-10: Fully accurate / crystal clear / comprehensive

Consider the student's responses across all their turns — if a later clarification corrected or added to an earlier statement, credit the improved version.

Give concise feedback per dimension (1-2 sentences each) and one specific suggestion for improvement.

Do not reward the student for simply matching the reference answer verbatim — reward correct explanations in their own words.`;

export async function evaluateTranscript(
  question: Question,
  turns: Turn[],
): Promise<Evaluation> {
  const transcript = turns
    .map((t) => `${t.role === "student" ? "Student" : "Tutor"}: ${t.text}`)
    .join("\n\n");

  const userContent = `Concept: ${question.concept}
Prompt given to student: ${question.prompt}

Reference answer (for your grading context only; do not require verbatim match):
${question.referenceAnswer}

Full conversation transcript:
${transcript}`;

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
            accuracyScore: { type: "integer" },
            clarityScore: { type: "integer" },
            completenessScore: { type: "integer" },
            accuracy: { type: "string" },
            clarity: { type: "string" },
            completeness: { type: "string" },
            suggestion: { type: "string" },
          },
          required: [
            "accuracyScore",
            "clarityScore",
            "completenessScore",
            "accuracy",
            "clarity",
            "completeness",
            "suggestion",
          ],
          additionalProperties: false,
        },
      },
    },
    system: SYSTEM,
    messages: [{ role: "user", content: userContent }],
  });

  const block = response.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") {
    throw new Error("No text block in response");
  }
  return JSON.parse(block.text) as Evaluation;
}
