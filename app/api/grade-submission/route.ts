// AI Grading API route
// Grades a single submission using OpenAI based on the assignment rubric
import { NextResponse } from "next/server";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { gradeSubmission, parseRubric, type Rubric } from "@/lib/grading";
import { z } from "zod";

const gradeSubmissionSchema = z.object({
  submissionId: z.string(),
});

// POST /api/grade-submission - Grade a submission using AI
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const { submissionId } = gradeSubmissionSchema.parse(body);

    // Load submission with assignment and course
    const submission = await db.studentSubmission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          include: {
            course: true,
          },
        },
        grades: true, // Check if already graded
      },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    // Check ownership
    const hasAccess = await checkResourceOwnership(submission.assignment.course.ownerId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Check if already graded (optional - you might want to allow re-grading)
    if (submission.grades.length > 0) {
      // For MVP, we'll allow re-grading by deleting old grade
      await db.submissionGrade.deleteMany({
        where: { submissionId },
      });
    }

    // Parse rubric
    const rubric = parseRubric(submission.assignment.rubricJson);

    // Call AI grading
    const gradingResult = await gradeSubmission(
      submission.assignment.description || submission.assignment.title,
      rubric,
      submission.content
    );

    // Save grade to database
    const grade = await db.submissionGrade.create({
      data: {
        submissionId: submission.id,
        grade: gradingResult.grade,
        feedback: gradingResult.feedback,
        rubricBreakdownJson: gradingResult.rubricBreakdown,
        aiModelUsed: "gpt-4-turbo-preview", // TODO: Make this configurable
      },
    });

    return NextResponse.json(grade);
  } catch (error) {
    console.error("Error grading submission:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    // Check if it's an OpenAI API error
    if (error instanceof Error && error.message.includes("OpenAI")) {
      return NextResponse.json(
        { error: "AI grading service unavailable. Please check your OpenAI API key." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Failed to grade submission" },
      { status: 500 }
    );
  }
}
