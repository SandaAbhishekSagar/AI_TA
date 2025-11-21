// Submissions API routes
import { NextResponse } from "next/server";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { z } from "zod";

const createSubmissionSchema = z.object({
  assignmentId: z.string(),
  studentIdentifier: z.string().min(1),
  content: z.string().min(1),
});

// POST /api/submissions - Create a new submission
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const { assignmentId, studentIdentifier, content } = createSubmissionSchema.parse(body);

    // Verify assignment exists and user has access
    const assignment = await db.assignment.findUnique({
      where: { id: assignmentId },
      include: { course: true },
    });

    if (!assignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    const hasAccess = await checkResourceOwnership(assignment.course.ownerId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    const submission = await db.studentSubmission.create({
      data: {
        assignmentId,
        studentIdentifier,
        content,
      },
    });

    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    console.error("Error creating submission:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create submission" },
      { status: 500 }
    );
  }
}
