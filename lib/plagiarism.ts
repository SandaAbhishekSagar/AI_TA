// Simple Plagiarism Detection
// Uses semantic similarity via embeddings to detect potential plagiarism
// Note: This is a basic implementation - not perfect but useful for MVP

import { getEmbedding } from "./openai";

/**
 * Result of a plagiarism check for a single submission
 */
export interface PlagiarismCheckResult {
  submissionId: string;
  studentIdentifier: string;
  similarityScore: number;
  similarTo: Array<{
    submissionId: string;
    studentIdentifier: string;
    similarityScore: number;
  }>;
  flagged: boolean;
}

/**
 * Parameters for plagiarism checking
 */
export interface PlagiarismCheckParams {
  submissionId: string;
  content: string;
  studentIdentifier: string;
  otherSubmissions: Array<{
    submissionId: string;
    content: string;
    studentIdentifier: string;
  }>;
  threshold?: number; // Similarity threshold (0-1), default 0.85
}

/**
 * Calculates cosine similarity between two vectors
 */
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error("Vectors must have the same length");
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;

  return dotProduct / denominator;
}

/**
 * Checks a submission for potential plagiarism by comparing with other submissions
 * Uses OpenAI embeddings to calculate semantic similarity
 * 
 * TODO: 
 * - Add caching for embeddings to reduce API calls
 * - Implement more sophisticated similarity algorithms
 * - Add support for checking against external sources
 * - Consider using specialized plagiarism detection APIs for production
 */
export async function checkPlagiarism(
  params: PlagiarismCheckParams
): Promise<PlagiarismCheckResult> {
  const threshold = params.threshold ?? 0.85;
  const similarTo: PlagiarismCheckResult["similarTo"] = [];

  try {
    // Get embedding for the current submission
    const currentEmbedding = await getEmbedding(params.content);

    // Compare with other submissions
    for (const otherSubmission of params.otherSubmissions) {
      // Skip comparing with itself
      if (otherSubmission.submissionId === params.submissionId) {
        continue;
      }

      try {
        const otherEmbedding = await getEmbedding(otherSubmission.content);
        const similarity = cosineSimilarity(currentEmbedding, otherEmbedding);

        if (similarity >= threshold) {
          similarTo.push({
            submissionId: otherSubmission.submissionId,
            studentIdentifier: otherSubmission.studentIdentifier,
            similarityScore: similarity,
          });
        }
      } catch (error) {
        console.error(
          `Failed to get embedding for submission ${otherSubmission.submissionId}:`,
          error
        );
        // Continue with other submissions
      }
    }

    // Sort by similarity score (highest first)
    similarTo.sort((a, b) => b.similarityScore - a.similarityScore);

    // Calculate overall similarity score (max similarity with any other submission)
    const maxSimilarity = similarTo.length > 0 ? similarTo[0].similarityScore : 0;

    return {
      submissionId: params.submissionId,
      studentIdentifier: params.studentIdentifier,
      similarityScore: maxSimilarity,
      similarTo,
      flagged: maxSimilarity >= threshold,
    };
  } catch (error) {
    console.error("Error checking plagiarism:", error);
    // Return a safe default result
    return {
      submissionId: params.submissionId,
      studentIdentifier: params.studentIdentifier,
      similarityScore: 0,
      similarTo: [],
      flagged: false,
    };
  }
}

/**
 * Batch checks multiple submissions for plagiarism
 * More efficient than individual checks as it can batch embedding requests
 * 
 * TODO: Implement batching of OpenAI API calls for better performance
 */
export async function checkPlagiarismBatch(
  submissions: Array<{
    submissionId: string;
    content: string;
    studentIdentifier: string;
  }>,
  threshold?: number
): Promise<PlagiarismCheckResult[]> {
  const results: PlagiarismCheckResult[] = [];

  for (const submission of submissions) {
    const result = await checkPlagiarism({
      submissionId: submission.submissionId,
      content: submission.content,
      studentIdentifier: submission.studentIdentifier,
      otherSubmissions: submissions,
      threshold,
    });
    results.push(result);
  }

  return results;
}
