// Assignments API routes
import { NextResponse } from "next/server";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { z } from "zod";

const createAssignmentSchema = z.object({
  courseId: z.string(),
  title: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string().nullable().optional(),
  rubric: z.object({
    criteria: z.array(z.object({
      name: z.string(),
      description: z.string(),
      maxScore: z.number(),
      weight: z.number().optional(),
    })),
    totalPoints: z.number().optional(),
    gradingScale: z.string().optional(),
  }),
});

// POST /api/assignments - Create a new assignment
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const { courseId, title, description, dueDate, rubric } = createAssignmentSchema.parse(body);

    // Verify course exists and user owns it
    const course = await db.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    const hasAccess = await checkResourceOwnership(course.ownerId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    const assignment = await db.assignment.create({
      data: {
        courseId,
        title,
        description: description || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        rubricJson: rubric as any,
      },
    });

    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    console.error("Error creating assignment:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create assignment" },
      { status: 500 }
    );
  }
}
