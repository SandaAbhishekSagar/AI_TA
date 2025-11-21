// Assignment detail page - shows submissions and grading controls
import { redirect } from "next/navigation";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, Sparkles, Shield, FileText } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { SubmissionsTable } from "@/components/assignments/submissions-table";
import { AddSubmissionDialog } from "@/components/assignments/add-submission-dialog";
import { GenerateQuizDialog } from "@/components/quiz/generate-quiz-dialog";
import { parseRubric } from "@/lib/grading";

export default async function AssignmentDetailPage({
  params,
}: {
  params: { courseId: string; assignmentId: string } | Promise<{ courseId: string; assignmentId: string }>;
}) {
  const user = await getCurrentUser();
  const resolvedParams = await (params instanceof Promise ? params : Promise.resolve(params));
  const { courseId, assignmentId } = resolvedParams;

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
    redirect(`/courses/${courseId}`);
  }

  // Check ownership
  const hasAccess = await checkResourceOwnership(assignment.course.ownerId);
  if (!hasAccess) {
    redirect(`/courses/${courseId}`);
  }

  const rubric = parseRubric(assignment.rubricJson);
  const ungradedCount = assignment.submissions.filter((s) => s.grades.length === 0).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/courses/${courseId}`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">{assignment.title}</h1>
              <p className="text-muted-foreground">{assignment.course.name}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <GenerateQuizDialog
              courseId={courseId}
              courseName={assignment.course.name}
              topic={assignment.title}
            />
            <AddSubmissionDialog assignmentId={assignmentId} />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Submissions</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{assignment.submissions.length}</div>
              <p className="text-xs text-muted-foreground">
                {ungradedCount} ungraded
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Graded</CardTitle>
              <Sparkles className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {assignment.submissions.filter((s) => s.grades.length > 0).length}
              </div>
              <p className="text-xs text-muted-foreground">AI-graded submissions</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Due Date</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {assignment.dueDate ? formatDate(assignment.dueDate) : "No due date"}
              </div>
            </CardContent>
          </Card>
        </div>

        {assignment.description && (
          <Card>
            <CardHeader>
              <CardTitle>Assignment Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">{assignment.description}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Grading Rubric</CardTitle>
            <CardDescription>AI will grade based on these criteria</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {rubric.criteria.map((criterion, index) => (
                <div key={index} className="flex items-start justify-between border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium">{criterion.name}</p>
                    <p className="text-sm text-muted-foreground">{criterion.description}</p>
                  </div>
                  <p className="text-sm font-medium">{criterion.maxScore} pts</p>
                </div>
              ))}
              <div className="pt-2 font-semibold">
                Total: {rubric.criteria.reduce((sum, c) => sum + c.maxScore, 0)} points
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Student Submissions</CardTitle>
            <CardDescription>Manage and grade student submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <SubmissionsTable
              submissions={assignment.submissions}
              assignment={assignment}
              courseId={courseId}
            />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
