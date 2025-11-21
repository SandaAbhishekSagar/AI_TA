// Dashboard page - shows overview stats and recent activity
import { redirect } from "next/navigation";
import { getCurrentUser, getUserCourses } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, FileText, GraduationCap, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const courses = await getUserCourses();

  // Get stats
  const courseIds = courses.map((c) => c.id);
  
  const [assignmentsCount, submissionsCount, gradedCount] = await Promise.all([
    db.assignment.count({
      where: { courseId: { in: courseIds } },
    }),
    db.studentSubmission.count({
      where: { assignment: { courseId: { in: courseIds } } },
    }),
    db.submissionGrade.count({
      where: {
        submission: {
          assignment: { courseId: { in: courseIds } },
        },
      },
    }),
  ]);

  const stats = [
    {
      title: "Courses",
      value: courses.length,
      icon: BookOpen,
      description: "Total courses",
    },
    {
      title: "Assignments",
      value: assignmentsCount,
      icon: FileText,
      description: "Total assignments",
    },
    {
      title: "Submissions",
      value: submissionsCount,
      icon: GraduationCap,
      description: "Student submissions",
    },
    {
      title: "Graded",
      value: gradedCount,
      icon: CheckCircle,
      description: "AI-graded submissions",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user.name || user.email}</p>
          </div>
          <Link href="/courses">
            <Button>View Courses</Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Courses</CardTitle>
            <CardDescription>Your most recently created courses</CardDescription>
          </CardHeader>
          <CardContent>
            {courses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No courses yet</p>
                <Link href="/courses">
                  <Button>Create Your First Course</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {courses.slice(0, 5).map((course) => (
                  <Link
                    key={course.id}
                    href={`/courses/${course.id}`}
                    className="block rounded-lg border p-4 hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{course.name}</h3>
                        {course.code && (
                          <p className="text-sm text-muted-foreground">{course.code}</p>
                        )}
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
