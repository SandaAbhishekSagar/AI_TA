// Plagiarism Check API route
// Checks all submissions in an assignment for potential plagiarism using semantic similarity
import { NextResponse } from "next/server";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { checkPlagiarismBatch } from "@/lib/plagiarism";
import { z } from "zod";

const plagiarismCheckSchema = z.object({
  assignmentId: z.string(),
  threshold: z.number().min(0).max(1).optional().default(0.85),
});

// POST /api/plagiarism-check - Check all submissions for plagiarism
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const { assignmentId, threshold } = plagiarismCheckSchema.parse(body);

    // Load assignment with all submissions
    const assignment = await db.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        course: true,
        submissions: true,
      },
    });

    if (!assignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    // Check ownership
    const hasAccess = await checkResourceOwnership(assignment.course.ownerId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    if (assignment.submissions.length < 2) {
      return NextResponse.json(
        { error: "Need at least 2 submissions to check for plagiarism" },
        { status: 400 }
      );
    }

    // Prepare submissions for plagiarism check
    const submissions = assignment.submissions.map((s) => ({
      submissionId: s.id,
      content: s.content,
      studentIdentifier: s.studentIdentifier,
    }));

    // Run plagiarism check
    const results = await checkPlagiarismBatch(submissions, threshold);

    // Update plagiarism scores in database
    const updatePromises = results.map((result) =>
      db.studentSubmission.update({
        where: { id: result.submissionId },
        data: { plagiarismScore: result.similarityScore },
      })
    );

    await Promise.all(updatePromises);

    const flaggedCount = results.filter((r) => r.flagged).length;

    return NextResponse.json({
      message: "Plagiarism check completed",
      totalSubmissions: results.length,
      flaggedCount,
      results: results.map((r) => ({
        submissionId: r.submissionId,
        studentIdentifier: r.studentIdentifier,
        similarityScore: r.similarityScore,
        flagged: r.flagged,
        similarTo: r.similarTo,
      })),
    });
  } catch (error) {
    console.error("Error checking plagiarism:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    // Check if it's an OpenAI API error
    if (error instanceof Error && error.message.includes("OpenAI")) {
      return NextResponse.json(
        { error: "Plagiarism check service unavailable. Please check your OpenAI API key." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Failed to check plagiarism" },
      { status: 500 }
    );
  }
}
