// Course detail page - shows assignments and course info
import { redirect } from "next/navigation";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, FileText, Trash2 } from "lucide-react";
import Link from "next/link";
import { CreateAssignmentDialog } from "@/components/assignments/create-assignment-dialog";
import { formatDate } from "@/lib/utils";
import { DeleteCourseButton } from "@/components/courses/delete-course-button";

export default async function CourseDetailPage({
  params,
}: {
  params: { courseId: string } | Promise<{ courseId: string }>;
}) {
  const user = await getCurrentUser();
  const resolvedParams = await (params instanceof Promise ? params : Promise.resolve(params));
  const { courseId } = resolvedParams;

  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      assignments: {
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              submissions: true,
            },
          },
        },
      },
    },
  });

  if (!course) {
    redirect("/courses");
  }

  // Check ownership
  const hasAccess = await checkResourceOwnership(course.ownerId);
  if (!hasAccess) {
    redirect("/courses");
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/courses">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">{course.name}</h1>
              {course.code && (
                <p className="text-muted-foreground">{course.code}</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <CreateAssignmentDialog courseId={courseId} />
            <DeleteCourseButton courseId={courseId} courseName={course.name} />
          </div>
        </div>

        {course.description && (
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{course.description}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Assignments</CardTitle>
            <CardDescription>Manage assignments and student submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {course.assignments.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No assignments yet</p>
                <CreateAssignmentDialog courseId={courseId} />
              </div>
            ) : (
              <div className="space-y-2">
                {course.assignments.map((assignment) => (
                  <Link
                    key={assignment.id}
                    href={`/courses/${courseId}/assignments/${assignment.id}`}
                    className="block rounded-lg border p-4 hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold">{assignment.title}</h3>
                        {assignment.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {assignment.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{assignment._count.submissions} submissions</span>
                          {assignment.dueDate && (
                            <span>Due: {formatDate(assignment.dueDate)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
