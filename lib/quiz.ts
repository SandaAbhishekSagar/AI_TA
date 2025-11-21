// Quiz Generation Engine
// Generates AI-powered quizzes based on course content and topics

import { callOpenAI, type QuizQuestion, type QuizResponse } from "./openai";
import { z } from "zod";

/**
 * Schema for validating quiz responses from AI
 */
const QuizResponseSchema = z.object({
  questions: z.array(
    z.object({
      questionText: z.string(),
      type: z.enum(["multiple_choice", "short_answer", "essay"]),
      options: z.array(z.string()).optional(),
      correctAnswer: z.string(),
      explanation: z.string().optional(),
    })
  ),
});

/**
 * Parameters for quiz generation
 */
export interface QuizGenerationParams {
  courseName: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  numQuestions: number;
  questionTypes?: ("multiple_choice" | "short_answer" | "essay")[];
}

/**
 * Builds the system prompt for AI quiz generation
 */
function buildQuizPrompt(params: QuizGenerationParams): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `You are an expert educational content creator specializing in creating high-quality quiz questions.
Your task is to generate quiz questions based on course content and topics.

IMPORTANT RULES:
1. Questions must be relevant to the topic and course
2. Difficulty should match the specified level
3. Multiple choice questions should have 4 options with one clearly correct answer
4. Provide clear, concise explanations for answers
5. Questions should test understanding, not just memorization
6. Return your response as valid JSON only

Return your response in this exact JSON format:
{
  "questions": [
    {
      "questionText": "string (the question)",
      "type": "multiple_choice" | "short_answer" | "essay",
      "options": ["array of strings for MCQ only"],
      "correctAnswer": "string (the correct answer)",
      "explanation": "string (optional explanation)"
    }
  ]
}`;

  const questionTypesText = params.questionTypes
    ? params.questionTypes.join(", ")
    : "mix of multiple choice, short answer, and essay questions";

  const userPrompt = `Course: ${params.courseName}
Topic: ${params.topic}
Difficulty: ${params.difficulty}
Number of Questions: ${params.numQuestions}
Question Types: ${questionTypesText}

Please generate ${params.numQuestions} ${params.difficulty} difficulty quiz questions about "${params.topic}" for the course "${params.courseName}".
Include a variety of question types: ${questionTypesText}.
For multiple choice questions, provide exactly 4 options.
Include explanations for answers where helpful.`;

  return { systemPrompt, userPrompt };
}

/**
 * Generates a quiz using AI
 * @param params - Quiz generation parameters
 * @returns Array of quiz questions
 */
export async function generateQuiz(params: QuizGenerationParams): Promise<QuizQuestion[]> {
  const { systemPrompt, userPrompt } = buildQuizPrompt(params);

  try {
    const response = await callOpenAI(systemPrompt, userPrompt);
    const parsed = JSON.parse(response);

    // Validate the response
    const validated = QuizResponseSchema.parse(parsed);

    // Ensure we have the right number of questions
    const questions = validated.questions.slice(0, params.numQuestions);

    // Validate multiple choice questions have options
    for (const question of questions) {
      if (question.type === "multiple_choice" && (!question.options || question.options.length < 2)) {
        console.warn(`Multiple choice question missing options: ${question.questionText}`);
        // Add default options if missing
        question.options = [
          question.correctAnswer,
          "Incorrect option 1",
          "Incorrect option 2",
          "Incorrect option 3",
        ];
      }
    }

    return questions;
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error(`Failed to generate quiz: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
