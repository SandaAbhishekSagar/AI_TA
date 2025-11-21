// Courses list page
import { redirect } from "next/navigation";
import { getCurrentUser, getUserCourses } from "@/lib/auth-helpers";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen } from "lucide-react";
import Link from "next/link";
import { CreateCourseDialog } from "@/components/courses/create-course-dialog";
import { formatDate } from "@/lib/utils";

export default async function CoursesPage() {
  const user = await getCurrentUser();
  const courses = await getUserCourses();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Courses</h1>
            <p className="text-muted-foreground">Manage your courses and assignments</p>
          </div>
          <CreateCourseDialog />
        </div>

        {courses.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first course to start managing assignments and grading
              </p>
              <CreateCourseDialog />
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Link key={course.id} href={`/courses/${course.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between">
                      <span>{course.name}</span>
                    </CardTitle>
                    {course.code && (
                      <CardDescription>{course.code}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    {course.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {course.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Created {formatDate(course.createdAt)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
