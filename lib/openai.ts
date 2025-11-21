// OpenAI client wrapper and utility functions
// Provides a clean abstraction for AI operations

import OpenAI from "openai";

// Initialize OpenAI client lazily
// TODO: Add rate limiting and error handling for production
let openaiInstance: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiInstance) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is not set");
    }
    openaiInstance = new OpenAI({
      apiKey,
    });
  }
  return openaiInstance;
}

export const openai = new Proxy({} as OpenAI, {
  get(_target, prop) {
    const client = getOpenAIClient();
    const value = (client as any)[prop];
    return typeof value === "function" ? value.bind(client) : value;
  },
});

/**
 * Type definitions for AI responses
 */
export interface GradingResponse {
  grade: string;
  feedback: string;
  rubricBreakdown: Array<{
    criterion: string;
    score: number;
    maxScore: number;
    feedback: string;
  }>;
}

export interface QuizQuestion {
  questionText: string;
  type: "multiple_choice" | "short_answer" | "essay";
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}

/**
 * Calls OpenAI with a prompt and returns the response
 * Handles JSON parsing and validation
 */
export async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  model: string = "gpt-4-turbo-preview"
): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    return content;
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error(`Failed to call OpenAI: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Gets embeddings for text using OpenAI's embedding model
 * Used for plagiarism detection via semantic similarity
 */
export async function getEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });

    return response.data[0]?.embedding ?? [];
  } catch (error) {
    console.error("OpenAI embedding error:", error);
    throw new Error(`Failed to get embedding: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
