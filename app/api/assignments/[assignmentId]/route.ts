// Assignment detail API routes
import { NextResponse } from "next/server";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";

// GET /api/assignments/[assignmentId] - Get assignment details with submissions
export async function GET(
  request: Request,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { assignmentId } = await params;

    const assignment = await db.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        course: true,
        submissions: {
          include: {
            grades: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    // Check ownership via course
    const hasAccess = await checkResourceOwnership(assignment.course.ownerId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    return NextResponse.json(assignment);
  } catch (error) {
    console.error("Error fetching assignment:", error);
    return NextResponse.json(
      { error: "Failed to fetch assignment" },
      { status: 500 }
    );
  }
}
