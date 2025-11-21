"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Submission {
  id: string;
  studentIdentifier: string;
  content: string;
  plagiarismScore?: number | null;
  createdAt: Date;
  grades: Array<{
    id: string;
    grade: string;
    feedback: string;
    rubricBreakdownJson: any;
    aiModelUsed: string;
    createdAt: Date;
  }>;
}

interface SubmissionsTableProps {
  submissions: Submission[];
  assignment: {
    id: string;
    title: string;
    description: string | null;
    rubricJson: any;
  };
  courseId: string;
}

export function SubmissionsTable({ submissions, assignment, courseId }: SubmissionsTableProps) {
  const router = useRouter();
  const [gradingSubmissionId, setGradingSubmissionId] = useState<string | null>(null);
  const [isGradingAll, setIsGradingAll] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const handleGradeSubmission = async (submissionId: string) => {
    setGradingSubmissionId(submissionId);
    try {
      const response = await fetch(`/api/grade-submission`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId }),
      });

      if (!response.ok) {
        throw new Error("Failed to grade submission");
      }

      router.refresh();
    } catch (error) {
      console.error("Error grading submission:", error);
      alert("Failed to grade submission. Please try again.");
    } finally {
      setGradingSubmissionId(null);
    }
  };

  const handleGradeAll = async () => {
    const ungraded = submissions.filter((s) => s.grades.length === 0);
    if (ungraded.length === 0) {
      alert("All submissions are already graded");
      return;
    }

    if (!confirm(`Grade ${ungraded.length} ungraded submissions? This may take a while.`)) {
      return;
    }

    setIsGradingAll(true);
    try {
      for (const submission of ungraded) {
        await handleGradeSubmission(submission.id);
        // Small delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      router.refresh();
    } catch (error) {
      console.error("Error grading all submissions:", error);
      alert("Some submissions failed to grade. Please check individually.");
    } finally {
      setIsGradingAll(false);
    }
  };

  const handleRunPlagiarismCheck = async () => {
    if (!confirm("Run plagiarism check on all submissions? This may take a while.")) {
      return;
    }

    try {
      const response = await fetch(`/api/plagiarism-check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId: assignment.id }),
      });

      if (!response.ok) {
        throw new Error("Failed to run plagiarism check");
      }

      router.refresh();
    } catch (error) {
      console.error("Error running plagiarism check:", error);
      alert("Failed to run plagiarism check. Please try again.");
    }
  };

  const ungradedCount = submissions.filter((s) => s.grades.length === 0).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {submissions.length} total submissions
        </div>
        <div className="flex gap-2">
          {ungradedCount > 0 && (
            <Button
              variant="outline"
              onClick={handleGradeAll}
              disabled={isGradingAll}
            >
              {isGradingAll ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Grading...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Grade All ({ungradedCount})
                </>
              )}
            </Button>
          )}
          <Button variant="outline" onClick={handleRunPlagiarismCheck}>
            <AlertTriangle className="mr-2 h-4 w-4" />
            Check Plagiarism
          </Button>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No submissions yet. Add a submission to get started.
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Plagiarism</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((submission) => {
                const grade = submission.grades[0];
                const isGrading = gradingSubmissionId === submission.id;
                const hasPlagiarism = submission.plagiarismScore && submission.plagiarismScore > 0.85;

                return (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">
                      {submission.studentIdentifier}
                    </TableCell>
                    <TableCell>{formatDate(submission.createdAt)}</TableCell>
                    <TableCell>
                      {grade ? (
                        <div className="flex items-center gap-2">
                          <Badge variant="default">{grade.grade}</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedSubmission(submission);
                              setShowFeedback(true);
                            }}
                          >
                            View Feedback
                          </Button>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Not graded</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {hasPlagiarism ? (
                        <Badge variant="destructive">
                          {Math.round((submission.plagiarismScore || 0) * 100)}% similar
                        </Badge>
                      ) : submission.plagiarismScore !== null && submission.plagiarismScore !== undefined ? (
                        <Badge variant="secondary">OK</Badge>
                      ) : (
                        <span className="text-muted-foreground">Not checked</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {!grade && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGradeSubmission(submission.id)}
                          disabled={isGrading}
                        >
                          {isGrading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Grading...
                            </>
                          ) : (
                            <>
                              <Sparkles className="mr-2 h-4 w-4" />
                              Grade
                            </>
                          )}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Feedback for {selectedSubmission?.studentIdentifier}
            </DialogTitle>
            <DialogDescription>AI-generated grade and feedback</DialogDescription>
          </DialogHeader>
          {selectedSubmission?.grades[0] && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Grade: {selectedSubmission.grades[0].grade}</h4>
                <p className="text-sm text-muted-foreground">
                  Model: {selectedSubmission.grades[0].aiModelUsed}
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Overall Feedback</h4>
                <p className="text-sm whitespace-pre-wrap">
                  {selectedSubmission.grades[0].feedback}
                </p>
              </div>
              {selectedSubmission.grades[0].rubricBreakdownJson && (
                <div>
                  <h4 className="font-semibold mb-2">Rubric Breakdown</h4>
                  <div className="space-y-2">
                    {Array.isArray(selectedSubmission.grades[0].rubricBreakdownJson) &&
                      selectedSubmission.grades[0].rubricBreakdownJson.map(
                        (item: any, index: number) => (
                          <div key={index} className="border rounded p-3">
                            <div className="flex justify-between items-start mb-1">
                              <span className="font-medium">{item.criterion}</span>
                              <span className="text-sm">
                                {item.score} / {item.maxScore}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">{item.feedback}</p>
                          </div>
                        )
                      )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
