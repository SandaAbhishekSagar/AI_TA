# AI Teacher Assistant - Setup Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add:
   - `DATABASE_URL` - Your PostgreSQL connection string (Supabase/Neon recommended)
   - `NEXTAUTH_SECRET` - Generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for local)
   - `OPENAI_API_KEY` - Your OpenAI API key from https://platform.openai.com/api-keys

3. **Set up the database:**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run migrations (creates tables)
   npm run db:migrate
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open http://localhost:3000** and sign up for your first account.

## Database Setup Options

### Option 1: Supabase (Recommended for MVP)
1. Create a free account at https://supabase.com
2. Create a new project
3. Copy the connection string from Settings > Database
4. Paste into `DATABASE_URL` in `.env`

### Option 2: Neon
1. Create a free account at https://neon.tech
2. Create a new project
3. Copy the connection string
4. Paste into `DATABASE_URL` in `.env`

### Option 3: Local PostgreSQL
1. Install PostgreSQL locally
2. Create a database: `createdb ai_ta`
3. Use connection string: `postgresql://user:password@localhost:5432/ai_ta`

## Running Migrations

After setting up your database:

```bash
# Create and apply migration
npm run db:migrate

# Or push schema without migration (for development)
npm run db:push
```

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── courses/      # Course CRUD
│   │   ├── assignments/  # Assignment CRUD
│   │   ├── submissions/  # Submission management
│   │   ├── grade-submission/  # AI grading
│   │   ├── generate-quiz/    # Quiz generation
│   │   └── plagiarism-check/ # Plagiarism detection
│   ├── auth/             # Sign in/up pages
│   ├── dashboard/        # Main dashboard
│   └── courses/          # Course management pages
├── components/           # React components
│   ├── ui/              # shadcn/ui components
│   ├── layout/          # Layout components
│   ├── courses/        # Course components
│   ├── assignments/    # Assignment components
│   └── quiz/          # Quiz components
├── lib/                # Core libraries
│   ├── auth.ts        # NextAuth config
│   ├── db.ts          # Prisma client
│   ├── openai.ts      # OpenAI wrapper
│   ├── grading.ts     # AI grading engine
│   ├── quiz.ts        # Quiz generation
│   └── plagiarism.ts  # Plagiarism detection
└── prisma/            # Database schema
    └── schema.prisma  # Prisma schema
```

## Key Features Implemented

✅ **Authentication**
- Email/password sign up and sign in
- NextAuth v5 with JWT sessions
- Protected routes
- User role management (PROFESSOR, ADMIN, STUDENT)

✅ **Course Management**
- Create, view, and delete courses
- Course code and description
- Owner-based access control

✅ **Assignment Management**
- Create assignments with custom rubrics
- Rubric builder with multiple criteria
- Due dates and descriptions
- JSON-based rubric storage

✅ **Student Submissions**
- Manual submission entry (text-based)
- Student identifier tracking
- TODO: File upload (PDF/DOCX) - marked in code

✅ **AI Grading**
- GPT-4 powered grading based on rubrics
- Per-criterion scoring and feedback
- Overall grade and feedback
- Batch grading support
- Fallback error handling

✅ **Quiz Generation**
- AI-generated quiz questions
- Multiple question types (MCQ, short answer, essay)
- Difficulty levels
- Export options (JSON, text)
- Optional database storage

✅ **Plagiarism Detection**
- Semantic similarity using OpenAI embeddings
- Cosine similarity comparison
- Configurable threshold
- Batch checking
- TODO: Caching and external sources

✅ **Dashboard**
- Course, assignment, and submission stats
- Recent courses list
- Quick navigation

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `NEXTAUTH_SECRET` | Secret for JWT signing | Yes |
| `NEXTAUTH_URL` | Your app's URL | Yes |
| `OPENAI_API_KEY` | OpenAI API key | Yes (for AI features) |

## Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run database migrations
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
```

## Production Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Make sure to set all required environment variables in your hosting platform:
- `DATABASE_URL` - Production PostgreSQL URL
- `NEXTAUTH_SECRET` - Strong random secret
- `NEXTAUTH_URL` - Your production domain
- `OPENAI_API_KEY` - Your OpenAI API key

## Troubleshooting

### Prisma Issues
- Make sure `DATABASE_URL` is set correctly
- Run `npm run db:generate` after schema changes
- Check database connection with `npm run db:studio`

### OpenAI API Issues
- Verify `OPENAI_API_KEY` is set
- Check API key has sufficient credits
- Review rate limits in OpenAI dashboard

### Build Issues
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npx tsc --noEmit`

## Next Steps / TODOs

The following features are marked as TODO in the codebase:

1. **File Upload Support** - PDF/DOCX parsing for submissions
2. **Bulk Submission Upload** - CSV or batch file processing
3. **LMS Integration** - Canvas/Blackboard sync
4. **Student Portal** - Student-facing interface
5. **Multi-tenant Admin** - University admin features
6. **Export Grades** - CSV export functionality
7. **Embedding Caching** - For plagiarism checks
8. **Rate Limiting** - For OpenAI API calls
9. **Email Notifications** - Grade notifications
10. **Advanced Analytics** - Detailed reporting

## Support

For issues or questions, please refer to the main README.md or open an issue in the repository.
