// AI Grading Engine
// Handles rubric-based grading of student submissions using OpenAI

import { callOpenAI, type GradingResponse } from "./openai";
import { z } from "zod";

/**
 * Schema for validating grading responses from AI
 */
const GradingResponseSchema = z.object({
  grade: z.string(),
  feedback: z.string(),
  rubricBreakdown: z.array(
    z.object({
      criterion: z.string(),
      score: z.number(),
      maxScore: z.number(),
      feedback: z.string(),
    })
  ),
});

/**
 * Type for rubric structure
 */
export interface RubricCriterion {
  name: string;
  description: string;
  maxScore: number;
  weight?: number; // Optional weight for weighted grading
}

export interface Rubric {
  criteria: RubricCriterion[];
  totalPoints?: number;
  gradingScale?: string; // e.g., "A: 90-100, B: 80-89, etc."
}

/**
 * Builds the system prompt for AI grading
 * This is a critical prompt that ensures consistent, rubric-based grading
 */
function buildGradingPrompt(
  assignmentDescription: string,
  rubric: Rubric,
  submissionContent: string
): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `You are an expert teaching assistant helping to grade student assignments.
Your task is to evaluate student submissions based on a provided rubric and assignment description.
You must be consistent, fair, and provide constructive feedback.

IMPORTANT RULES:
1. Grade strictly according to the rubric criteria provided
2. Provide specific, actionable feedback for each criterion
3. Be consistent in your grading across similar submissions
4. Return your response as valid JSON only
5. Scores must be between 0 and the maxScore for each criterion
6. The overall grade should reflect the rubric breakdown

Return your response in this exact JSON format:
{
  "grade": "string (numeric score or letter grade)",
  "feedback": "string (overall feedback paragraph)",
  "rubricBreakdown": [
    {
      "criterion": "string (criterion name)",
      "score": number,
      "maxScore": number,
      "feedback": "string (specific feedback for this criterion)"
    }
  ]
}`;

  const rubricText = rubric.criteria
    .map(
      (criterion, index) =>
        `${index + 1}. ${criterion.name} (${criterion.maxScore} points): ${criterion.description}`
    )
    .join("\n");

  const userPrompt = `Assignment Description:
${assignmentDescription}

Rubric:
${rubricText}
${rubric.totalPoints ? `Total Points: ${rubric.totalPoints}` : ""}
${rubric.gradingScale ? `Grading Scale: ${rubric.gradingScale}` : ""}

Student Submission:
${submissionContent}

Please grade this submission according to the rubric above. Provide a grade, overall feedback, and detailed breakdown for each criterion.`;

  return { systemPrompt, userPrompt };
}

/**
 * Grades a student submission using AI
 * @param assignmentDescription - The assignment instructions
 * @param rubric - The rubric structure
 * @param submissionContent - The student's submission text
 * @returns Grading response with grade, feedback, and rubric breakdown
 */
export async function gradeSubmission(
  assignmentDescription: string,
  rubric: Rubric,
  submissionContent: string
): Promise<GradingResponse> {
  const { systemPrompt, userPrompt } = buildGradingPrompt(
    assignmentDescription,
    rubric,
    submissionContent
  );

  try {
    const response = await callOpenAI(systemPrompt, userPrompt);
    const parsed = JSON.parse(response);

    // Validate the response against our schema
    const validated = GradingResponseSchema.parse(parsed);

    // Additional validation: ensure scores are within bounds
    for (const breakdown of validated.rubricBreakdown) {
      if (breakdown.score < 0 || breakdown.score > breakdown.maxScore) {
        console.warn(
          `Score ${breakdown.score} out of bounds for ${breakdown.criterion}, clamping to valid range`
        );
        breakdown.score = Math.max(0, Math.min(breakdown.score, breakdown.maxScore));
      }
    }

    return validated;
  } catch (error) {
    console.error("Error grading submission:", error);

    // Fallback response in case of AI failure
    return {
      grade: "N/A",
      feedback: `Unable to grade this submission automatically. Error: ${error instanceof Error ? error.message : "Unknown error"}. Please review manually.`,
      rubricBreakdown: rubric.criteria.map((criterion) => ({
        criterion: criterion.name,
        score: 0,
        maxScore: criterion.maxScore,
        feedback: "Automatic grading failed. Please review manually.",
      })),
    };
  }
}

/**
 * Parses a rubric from JSON stored in the database
 * Handles various rubric formats and provides defaults
 */
export function parseRubric(rubricJson: unknown): Rubric {
  if (!rubricJson || typeof rubricJson !== "object") {
    // Default rubric if none provided
    return {
      criteria: [
        {
          name: "Content Quality",
          description: "Overall quality and completeness of the submission",
          maxScore: 100,
        },
      ],
      totalPoints: 100,
    };
  }

  const rubric = rubricJson as Record<string, unknown>;

  // Handle different rubric formats
  if (Array.isArray(rubric.criteria)) {
    return {
      criteria: rubric.criteria as RubricCriterion[],
      totalPoints: (rubric.totalPoints as number) || undefined,
      gradingScale: (rubric.gradingScale as string) || undefined,
    };
  }

  // Fallback: try to extract criteria from common formats
  return {
    criteria: [
      {
        name: "Overall",
        description: "Overall assessment",
        maxScore: (rubric.totalPoints as number) || 100,
      },
    ],
    totalPoints: (rubric.totalPoints as number) || 100,
  };
}
