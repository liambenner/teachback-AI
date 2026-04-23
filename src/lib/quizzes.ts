import type { Quiz } from "./types";

import chemistry from "@/data/chemistry.json";
import math from "@/data/math.json";
import biology from "@/data/biology.json";
import physics from "@/data/physics.json";

const quizzes: Quiz[] = [
  chemistry as Quiz,
  math as Quiz,
  biology as Quiz,
  physics as Quiz,
];

export function getAllQuizzes(): Quiz[] {
  return quizzes;
}

export function getQuizById(id: string): Quiz | undefined {
  return quizzes.find((q) => q.id === id);
}
