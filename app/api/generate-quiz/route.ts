// Quiz Generation API route
// Generates AI-powered quiz questions based on course content
import { NextResponse } from "next/server";
import { getCurrentUser, checkResourceOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { generateQuiz, type QuizGenerationParams } from "@/lib/quiz";
import { z } from "zod";

const generateQuizSchema = z.object({
  courseId: z.string(),
  topic: z.string().min(1),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  numQuestions: z.number().min(1).max(50).default(10),
  questionTypes: z.array(z.enum(["multiple_choice", "short_answer", "essay"])).optional(),
  saveToDatabase: z.boolean().optional().default(false),
  quizTitle: z.string().optional(),
});

// POST /api/generate-quiz - Generate quiz questions
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const {
      courseId,
      topic,
      difficulty,
      numQuestions,
      questionTypes,
      saveToDatabase,
      quizTitle,
    } = generateQuizSchema.parse(body);

    // Verify course exists and user has access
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

    // Generate quiz using AI
    const params: QuizGenerationParams = {
      courseName: course.name,
      topic,
      difficulty,
      numQuestions,
      questionTypes: questionTypes || ["multiple_choice", "short_answer"],
    };

    const questions = await generateQuiz(params);

    // Optionally save to database
    let quizId = null;
    if (saveToDatabase) {
      const quiz = await db.quiz.create({
        data: {
          courseId,
          title: quizTitle || `Quiz: ${topic}`,
          topic,
          difficulty,
          questions: {
            create: questions.map((q, index) => ({
              questionText: q.questionText,
              type: q.type,
              options: q.options ? (q.options as any) : undefined,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation || undefined,
              order: index,
            })),
          },
        },
      });
      quizId = quiz.id;
    }

    return NextResponse.json({
      questions,
      quizId,
      courseName: course.name,
      topic,
      difficulty,
    });
  } catch (error) {
    console.error("Error generating quiz:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    // Check if it's an OpenAI API error
    if (error instanceof Error && error.message.includes("OpenAI")) {
      return NextResponse.json(
        { error: "Quiz generation service unavailable. Please check your OpenAI API key." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate quiz" },
      { status: 500 }
    );
  }
}
