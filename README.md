# AI Teacher Assistant

An AI-powered SaaS web application for university professors to automate grading, generate quizzes, and manage course assignments.

## Features

- **AI-Powered Grading**: Automatically grade student submissions based on customizable rubrics
- **Quiz Generation**: Generate quiz questions using AI based on course content
- **Plagiarism Detection**: Basic semantic similarity checking for potential plagiarism
- **Course Management**: Create and manage courses and assignments
- **Submission Portal**: Upload and manage student submissions
- **Rubric-Based Grading**: Define custom grading criteria with detailed rubrics

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Authentication**: NextAuth v5
- **Database**: PostgreSQL with Prisma ORM
- **AI**: OpenAI API (GPT-4)
- **Deployment**: Vercel-compatible

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (Supabase/Neon recommended)
- OpenAI API key

### Installation

See [SETUP.md](./SETUP.md) for detailed setup instructions.

Quick start:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your database URL, NextAuth secret, and OpenAI API key.

3. **Set up the database:**
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) and sign up for your first account.

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── courses/           # Course management pages
│   └── dashboard/         # Dashboard page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Layout components
│   ├── courses/          # Course-related components
│   ├── assignments/     # Assignment components
│   └── quiz/            # Quiz generation components
├── lib/                  # Core libraries
│   ├── auth.ts          # NextAuth configuration
│   ├── db.ts            # Prisma client
│   ├── openai.ts        # OpenAI client wrapper
│   ├── grading.ts       # AI grading engine
│   ├── quiz.ts          # Quiz generation
│   └── plagiarism.ts    # Plagiarism detection
└── prisma/              # Database schema and migrations
    └── schema.prisma    # Prisma schema
```

## Key Features Implementation

### AI Grading
- Uses GPT-4 with carefully crafted prompts
- Supports custom rubrics with multiple criteria
- Returns detailed feedback and per-criterion scores
- Handles errors gracefully with fallback responses

### Quiz Generation
- Generates questions based on course topics
- Supports multiple question types (MCQ, short answer, essay)
- Configurable difficulty levels
- Export options (JSON, plain text)

### Plagiarism Detection
- Uses OpenAI embeddings for semantic similarity
- Compares submissions within an assignment
- Configurable similarity threshold
- TODO: Add caching and external source checking

## TODO / Future Enhancements

- [ ] File upload support (PDF/DOCX parsing)
- [ ] Bulk submission upload
- [ ] LMS integration (Canvas/Blackboard)
- [ ] Student-facing portal
- [ ] Multi-tenant admin features
- [ ] Export grades to CSV
- [ ] Advanced analytics and reporting
- [ ] Email notifications
- [ ] Rate limiting for AI API calls
- [ ] Embedding caching for plagiarism checks

## License

ISC
