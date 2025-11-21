"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2, Copy, Download } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface GenerateQuizDialogProps {
  courseId: string;
  courseName: string;
  topic: string;
}

export function GenerateQuizDialog({ courseId, courseName, topic }: GenerateQuizDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    topic: topic,
    difficulty: "medium" as "easy" | "medium" | "hard",
    numQuestions: 10,
    questionTypes: ["multiple_choice", "short_answer"] as string[],
  });
  const [generatedQuiz, setGeneratedQuiz] = useState<any>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setGeneratedQuiz(null);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          topic: formData.topic,
          difficulty: formData.difficulty,
          numQuestions: formData.numQuestions,
          questionTypes: formData.questionTypes,
          saveToDatabase: false,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate quiz");
      }

      const data = await response.json();
      setGeneratedQuiz(data);
    } catch (error) {
      console.error("Error generating quiz:", error);
      alert(error instanceof Error ? error.message : "Failed to generate quiz. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyQuiz = () => {
    if (!generatedQuiz) return;
    const text = JSON.stringify(generatedQuiz.questions, null, 2);
    navigator.clipboard.writeText(text);
    alert("Quiz copied to clipboard!");
  };

  const handleExportText = () => {
    if (!generatedQuiz) return;
    let text = `Quiz: ${generatedQuiz.topic}\n`;
    text += `Course: ${generatedQuiz.courseName}\n`;
    text += `Difficulty: ${generatedQuiz.difficulty}\n\n`;
    
    generatedQuiz.questions.forEach((q: any, index: number) => {
      text += `${index + 1}. ${q.questionText}\n`;
      if (q.type === "multiple_choice" && q.options) {
        q.options.forEach((opt: string, i: number) => {
          text += `   ${String.fromCharCode(65 + i)}. ${opt}\n`;
        });
      }
      text += `   Correct Answer: ${q.correctAnswer}\n`;
      if (q.explanation) {
        text += `   Explanation: ${q.explanation}\n`;
      }
      text += "\n";
    });

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `quiz-${generatedQuiz.topic}-${Date.now()}.txt`;
    a.click();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Quiz
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generate AI Quiz</DialogTitle>
          <DialogDescription>
            Generate quiz questions based on course content and topics
          </DialogDescription>
        </DialogHeader>

        {!generatedQuiz ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="e.g., Introduction to Algorithms"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select
                value={formData.difficulty}
                onValueChange={(value: any) => setFormData({ ...formData, difficulty: value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="numQuestions">Number of Questions</Label>
              <Input
                id="numQuestions"
                type="number"
                min="1"
                max="50"
                value={formData.numQuestions}
                onChange={(e) => setFormData({ ...formData, numQuestions: parseInt(e.target.value) || 10 })}
                disabled={isLoading}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={handleCopyQuiz}>
                <Copy className="mr-2 h-4 w-4" />
                Copy JSON
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportText}>
                <Download className="mr-2 h-4 w-4" />
                Export Text
              </Button>
            </div>
            <div className="space-y-3">
              {generatedQuiz.questions.map((question: any, index: number) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-base">
                      {index + 1}. {question.questionText}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {question.type === "multiple_choice" && question.options && (
                      <div className="space-y-1">
                        {question.options.map((opt: string, i: number) => (
                          <div key={i} className="text-sm">
                            {String.fromCharCode(65 + i)}. {opt}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="text-sm">
                      <strong>Correct Answer:</strong> {question.correctAnswer}
                    </div>
                    {question.explanation && (
                      <div className="text-sm text-muted-foreground">
                        <strong>Explanation:</strong> {question.explanation}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <DialogFooter>
          {generatedQuiz && (
            <Button variant="outline" onClick={() => setGeneratedQuiz(null)}>
              Generate Another
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Close
          </Button>
          {!generatedQuiz && (
            <Button onClick={handleGenerate} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Quiz
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
