import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, desc, eq, ilike, isNull, or, sql } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  activityLogs,
  adminReports,
  communityPosts,
  courses,
  designFavorites,
  designLikes,
  designReports,
  designs,
  documents,
  faculties,
  favorites,
  mockExams,
  mockResults,
  notifications,
  personalNotes,
  postUpvotes,
  readingHistory,
  studyLists,
  subjects,
  universities,
  userDownloads,
  users,
} from './src/db/schema.ts';
import { logActivity } from './src/db/users.ts';
import { requireAuth, requireRole, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '5mb' }));

interface StoredQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function slugify(value: string): string {
  return (
    (value || 'item')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `item-${Date.now()}`
  );
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function handleDbError(res: Response, error: unknown, context: string) {
  console.error(`[API] ${context}:`, error);
  res.status(500).json({ error: 'Erro interno ao processar dados. Tente novamente.' });
}

/* ---------------- Health ---------------- */

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'EXAVO Academic API',
    author: 'Lourenço Umue',
    timestamp: new Date().toISOString(),
  });
});

/* ---------------- Public Academic Catalog ---------------- */

app.get('/api/universities', async (req: Request, res: Response) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const typeFilter = typeof req.query.type === 'string' ? req.query.type.trim() : '';
    const conditions = [];
    if (q) {
      conditions.push(
        or(
          ilike(universities.name, `%${q}%`),
          ilike(universities.acronym, `%${q}%`),
          ilike(universities.city, `%${q}%`)
        )
      );
    }
    if (typeFilter === 'Pública' || typeFilter === 'Privada') {
      conditions.push(eq(universities.type, typeFilter));
    }

    const rows =
      conditions.length > 0
        ? await db.select().from(universities).where(and(...conditions)).orderBy(universities.name)
        : await db.select().from(universities).orderBy(universities.name);

    res.json({
      universities: rows.map((u) => ({
        id: u.slug,
        dbId: u.id,
        acronym: u.acronym,
        name: u.name,
        city: u.city,
        type: u.type,
        founded: u.founded,
        facultiesCount: u.facultiesCount,
        coursesCount: u.coursesCount,
        documentsCount: u.documentsCount,
        studentsCount: u.studentsCount,
        description: u.description,
        accentColor: u.accentColor,
      })),
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/universities');
  }
});

app.get('/api/faculties', async (_req: Request, res: Response) => {
  try {
    const rows = await db
      .select({
        id: faculties.slug,
        dbId: faculties.id,
        universitySlug: universities.slug,
        universityAcronym: universities.acronym,
        name: faculties.name,
        acronym: faculties.acronym,
        dean: faculties.dean,
        coursesCount: faculties.coursesCount,
        documentsCount: faculties.documentsCount,
      })
      .from(faculties)
      .innerJoin(universities, eq(faculties.universityId, universities.id))
      .orderBy(faculties.name);

    res.json({ faculties: rows.map((r) => ({ ...r, universityId: r.universitySlug })) });
  } catch (error) {
    handleDbError(res, error, 'GET /api/faculties');
  }
});

app.get('/api/courses', async (req: Request, res: Response) => {
  try {
    const uniSlug = typeof req.query.university === 'string' ? req.query.university.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const rows = await db
      .select({
        id: courses.slug,
        dbId: courses.id,
        universityId: universities.slug,
        universityAcronym: universities.acronym,
        facultyId: faculties.slug,
        facultyName: faculties.name,
        name: courses.name,
        degree: courses.degree,
        durationYears: courses.durationYears,
        subjectsCount: courses.subjectsCount,
        documentsCount: courses.documentsCount,
        description: courses.description,
      })
      .from(courses)
      .innerJoin(universities, eq(courses.universityId, universities.id))
      .leftJoin(faculties, eq(courses.facultyId, faculties.id))
      .orderBy(courses.name);

    const filtered = rows.filter((c) => {
      if (uniSlug && uniSlug !== 'all' && c.universityId !== uniSlug) return false;
      if (q) {
        const needle = q.toLowerCase();
        return (
          c.name.toLowerCase().includes(needle) ||
          c.universityAcronym.toLowerCase().includes(needle) ||
          c.description.toLowerCase().includes(needle)
        );
      }
      return true;
    });

    res.json({ courses: filtered });
  } catch (error) {
    handleDbError(res, error, 'GET /api/courses');
  }
});

app.get('/api/subjects', async (req: Request, res: Response) => {
  try {
    const courseSlug = typeof req.query.course === 'string' ? req.query.course.trim() : '';
    const rows = await db
      .select({
        id: subjects.slug,
        dbId: subjects.id,
        courseId: courses.slug,
        courseName: courses.name,
        name: subjects.name,
        code: subjects.code,
        semester: subjects.semester,
        credits: subjects.credits,
        documentsCount: subjects.documentsCount,
        examsCount: subjects.examsCount,
        syllabusJson: subjects.syllabusJson,
      })
      .from(subjects)
      .innerJoin(courses, eq(subjects.courseId, courses.id))
      .orderBy(subjects.name);

    const filtered = rows
      .filter((s) => (!courseSlug || courseSlug === 'all' ? true : s.courseId === courseSlug))
      .map((s) => ({
        id: s.id,
        courseId: s.courseId,
        courseName: s.courseName,
        name: s.name,
        code: s.code,
        semester: s.semester,
        credits: s.credits,
        documentsCount: s.documentsCount,
        examsCount: s.examsCount,
        syllabus: safeJsonParse<string[]>(s.syllabusJson, []),
      }));

    res.json({ subjects: filtered });
  } catch (error) {
    handleDbError(res, error, 'GET /api/subjects');
  }
});

app.get('/api/documents', async (req: Request, res: Response) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const uniAcronym = typeof req.query.university === 'string' ? req.query.university.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (q) {
      conditions.push(
        or(
          ilike(documents.title, `%${q}%`),
          ilike(documents.subjectName, `%${q}%`),
          ilike(documents.universityAcronym, `%${q}%`),
          ilike(documents.courseName, `%${q}%`)
        )
      );
    }
    if (category && category !== 'Todas') conditions.push(eq(documents.category, category));
    if (uniAcronym && uniAcronym !== 'all') conditions.push(eq(documents.universityAcronym, uniAcronym));
    if (status) conditions.push(eq(documents.status, status));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await db
      .select()
      .from(documents)
      .where(whereClause)
      .orderBy(desc(documents.createdAt))
      .limit(limit)
      .offset(offset);

    res.json({
      documents: rows.map((d) => ({
        id: d.slug,
        dbId: d.id,
        title: d.title,
        shortTitle: d.shortTitle,
        category: d.category,
        universityId: d.universityAcronym.toLowerCase(),
        universityAcronym: d.universityAcronym,
        facultyName: d.facultyName,
        courseName: d.courseName,
        subjectId: d.subjectSlug,
        subjectName: d.subjectName,
        year: d.year,
        semester: d.semester,
        pages: d.pages,
        fileSize: d.fileSize,
        downloads: d.downloads,
        rating: d.rating,
        author: d.author,
        uploadedAt: d.createdAt.toISOString(),
        coverType: d.coverType,
        coverColor: d.coverColor,
        description: d.description,
        status: d.status,
        pdfPages: safeJsonParse(d.pdfPagesJson, []),
        isPopular: d.isPopular,
        isRecent: d.isRecent,
      })),
      page,
      limit,
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/documents');
  }
});

app.get('/api/mock-exams', async (_req: Request, res: Response) => {
  try {
    const rows = await db.select().from(mockExams).orderBy(desc(mockExams.createdAt));
    res.json({
      exams: rows.map((e) => {
        const parsed = safeJsonParse<StoredQuestion[]>(e.questionsJson, []);
        return {
          id: e.slug,
          title: e.title,
          universityAcronym: e.universityAcronym,
          subjectName: e.subjectName,
          year: e.year,
          durationMinutes: e.durationMinutes,
          difficulty: e.difficulty,
          attempts: e.attempts,
          questionsCount: parsed.length,
          // Keep answer key on server; client receives questions for real server-side grading
          questions: parsed.map((q) => ({
            id: q.id,
            topic: q.topic,
            question: q.question,
            options: q.options,
          })),
        };
      }),
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/mock-exams');
  }
});

app.get('/api/posts', async (_req: Request, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(communityPosts)
      .orderBy(desc(communityPosts.createdAt))
      .limit(50);
    res.json({
      posts: rows.map((p) => ({
        id: String(p.id),
        authorId: String(p.authorUserId ?? 'member'),
        authorName: p.authorName,
        authorInitials: p.authorInitials,
        authorCourse: p.authorCourse,
        authorUniversity: p.authorUniversity,
        createdAt: p.createdAt.toISOString(),
        topic: p.topic,
        title: p.title,
        content: p.content,
        subjectName: p.subjectName,
        upvotes: p.upvotes,
        comments: safeJsonParse(p.commentsJson, []),
      })),
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/posts');
  }
});

app.get('/api/notifications', async (_req: Request, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(notifications)
      .where(isNull(notifications.userId))
      .orderBy(desc(notifications.createdAt))
      .limit(20);
    res.json({
      notifications: rows.map((n) => ({
        id: String(n.id),
        title: n.title,
        message: n.message,
        category: n.category,
        isRead: n.isRead,
        targetView: n.targetView,
        createdAt: n.createdAt.toISOString(),
        personal: false,
      })),
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/notifications');
  }
});

/* ---------------- Authenticated User Routes ---------------- */

app.get('/api/me', requireAuth, async (req: AuthRequest, res: Response) => {
  res.json({ user: req.dbUser });
});

app.put('/api/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const me = req.dbUser!;
    const name = typeof req.body.name === 'string' && req.body.name.trim() ? req.body.name.trim().slice(0, 120) : me.name;
    const bio = typeof req.body.bio === 'string' ? req.body.bio.trim().slice(0, 400) : me.bio;
    const track = req.body.track === 'universitario' ? 'universitario' : 'pre-universitario';
    const yearLabel = typeof req.body.yearLabel === 'string' ? req.body.yearLabel.trim().slice(0, 40) : me.yearLabel;
    const universitySlug = typeof req.body.universitySlug === 'string' ? req.body.universitySlug.trim().slice(0, 40) : me.universitySlug;
    const courseSlug = typeof req.body.courseSlug === 'string' ? req.body.courseSlug.trim().slice(0, 60) : me.courseSlug;

    const [updated] = await db
      .update(users)
      .set({ name, bio, track, yearLabel, universitySlug, courseSlug, updatedAt: new Date() })
      .where(eq(users.id, me.id))
      .returning();

    res.json({ user: updated });
  } catch (error) {
    handleDbError(res, error, 'PUT /api/me');
  }
});

app.get('/api/me/stats', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.dbUser!.id;
    const [results, favs, dls, notesRows, histRows] = await Promise.all([
      db.select().from(mockResults).where(eq(mockResults.userId, userId)).orderBy(desc(mockResults.createdAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(favorites).where(eq(favorites.userId, userId)),
      db.select({ count: sql<number>`count(*)::int` }).from(userDownloads).where(eq(userDownloads.userId, userId)),
      db.select({ count: sql<number>`count(*)::int` }).from(personalNotes).where(eq(personalNotes.userId, userId)),
      db.select({ count: sql<number>`count(*)::int` }).from(readingHistory).where(eq(readingHistory.userId, userId)),
    ]);

    const totalExams = results.length;
    const avgScore =
      totalExams > 0
        ? Math.round((results.reduce((acc, r) => acc + r.scoreOutOf20, 0) / totalExams) * 10) / 10
        : 0;
    const bestScore = totalExams > 0 ? Math.max(...results.map((r) => r.scoreOutOf20)) : 0;
    const passedCount = results.filter((r) => r.scoreOutOf20 >= 10).length;
    const passRate = totalExams > 0 ? Math.round((passedCount / totalExams) * 100) : 0;

    res.json({
      stats: {
        totalExams,
        avgScore,
        bestScore,
        passRate,
        favoritesCount: favs[0]?.count ?? 0,
        downloadsCount: dls[0]?.count ?? 0,
        notesCount: notesRows[0]?.count ?? 0,
        historyCount: histRows[0]?.count ?? 0,
      },
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/stats');
  }
});

app.get('/api/me/favorites', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select({ documentSlug: favorites.documentSlug })
      .from(favorites)
      .where(eq(favorites.userId, req.dbUser!.id));
    res.json({ favoriteIds: rows.map((r) => r.documentSlug) });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/favorites');
  }
});

app.post('/api/me/favorites/:docSlug', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const docSlug = String(req.params.docSlug || '').trim().slice(0, 120);
    if (!docSlug) {
      res.status(400).json({ error: 'Identificador de documento inválido.' });
      return;
    }
    await db
      .insert(favorites)
      .values({ userId: req.dbUser!.id, documentSlug: docSlug })
      .onConflictDoNothing();
    res.json({ saved: true, documentSlug: docSlug });
  } catch (error) {
    handleDbError(res, error, 'POST /api/me/favorites');
  }
});

app.delete('/api/me/favorites/:docSlug', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const docSlug = String(req.params.docSlug || '').trim();
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, req.dbUser!.id), eq(favorites.documentSlug, docSlug)));
    res.json({ removed: true, documentSlug: docSlug });
  } catch (error) {
    handleDbError(res, error, 'DELETE /api/me/favorites');
  }
});

app.get('/api/me/history', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(readingHistory)
      .where(eq(readingHistory.userId, req.dbUser!.id))
      .orderBy(desc(readingHistory.updatedAt))
      .limit(40);
    res.json({ history: rows });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/history');
  }
});

app.post('/api/me/history', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const documentSlug = typeof req.body.documentSlug === 'string' ? req.body.documentSlug.trim().slice(0, 120) : '';
    const documentTitle = typeof req.body.documentTitle === 'string' ? req.body.documentTitle.trim().slice(0, 200) : '';
    const subjectName = typeof req.body.subjectName === 'string' ? req.body.subjectName.trim().slice(0, 100) : 'Geral';
    const universityAcronym = typeof req.body.universityAcronym === 'string' ? req.body.universityAcronym.trim().slice(0, 20) : 'UAN';
    const lastPage = Math.max(1, Number(req.body.lastPage) || 1);
    const progressPercent = Math.max(0, Math.min(100, Math.round(Number(req.body.progressPercent) || 100)));

    if (!documentSlug || !documentTitle) {
      res.status(400).json({ error: 'Dados de leitura inválidos.' });
      return;
    }

    await db
      .insert(readingHistory)
      .values({
        userId: req.dbUser!.id,
        documentSlug,
        documentTitle,
        subjectName,
        universityAcronym,
        lastPage,
        progressPercent,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [readingHistory.userId, readingHistory.documentSlug],
        set: { lastPage, progressPercent, updatedAt: new Date() },
      });

    res.json({ recorded: true });
  } catch (error) {
    handleDbError(res, error, 'POST /api/me/history');
  }
});

app.get('/api/me/downloads', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(userDownloads)
      .where(eq(userDownloads.userId, req.dbUser!.id))
      .orderBy(desc(userDownloads.createdAt));
    res.json({ downloads: rows });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/downloads');
  }
});

app.post('/api/documents/:slug/download', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim().slice(0, 120);
    const [doc] = await db.select().from(documents).where(eq(documents.slug, slug)).limit(1);
    if (!doc) {
      res.status(404).json({ error: 'Documento não encontrado.' });
      return;
    }

    await db
      .update(documents)
      .set({ downloads: sql`${documents.downloads} + 1` })
      .where(eq(documents.id, doc.id));

    await db
      .insert(userDownloads)
      .values({
        userId: req.dbUser!.id,
        documentSlug: doc.slug,
        documentTitle: doc.title,
        fileSize: doc.fileSize,
      })
      .onConflictDoNothing();

    await logActivity(req.dbUser!.id, 'DOWNLOAD_DOCUMENT', 'document', doc.slug, doc.title);
    res.json({ ok: true, downloads: doc.downloads + 1 });
  } catch (error) {
    handleDbError(res, error, 'POST /api/documents/:slug/download');
  }
});

app.get('/api/me/notes', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(personalNotes)
      .where(eq(personalNotes.userId, req.dbUser!.id))
      .orderBy(desc(personalNotes.updatedAt));
    res.json({ notes: rows });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/notes');
  }
});

app.post('/api/me/notes', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim().slice(0, 160) : '';
    const content = typeof req.body.content === 'string' ? req.body.content.slice(0, 10000) : '';
    const subjectName = typeof req.body.subjectName === 'string' ? req.body.subjectName.trim().slice(0, 80) : 'Geral';
    if (!title) {
      res.status(400).json({ error: 'O título da nota é obrigatório.' });
      return;
    }
    const [created] = await db
      .insert(personalNotes)
      .values({ userId: req.dbUser!.id, title, subjectName, content })
      .returning();
    await logActivity(req.dbUser!.id, 'CREATE_NOTE', 'personal_note', String(created.id), title);
    res.status(201).json({ note: created });
  } catch (error) {
    handleDbError(res, error, 'POST /api/me/notes');
  }
});

app.delete('/api/me/notes/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const noteId = Number(req.params.id);
    if (!Number.isInteger(noteId)) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    await db
      .delete(personalNotes)
      .where(and(eq(personalNotes.id, noteId), eq(personalNotes.userId, req.dbUser!.id)));
    res.json({ deleted: true });
  } catch (error) {
    handleDbError(res, error, 'DELETE /api/me/notes');
  }
});

app.get('/api/me/notifications', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(notifications)
      .where(or(eq(notifications.userId, req.dbUser!.id), isNull(notifications.userId)))
      .orderBy(desc(notifications.createdAt))
      .limit(30);
    res.json({
      notifications: rows.map((n) => ({
        id: String(n.id),
        title: n.title,
        message: n.message,
        category: n.category,
        isRead: n.isRead,
        targetView: n.targetView,
        createdAt: n.createdAt.toISOString(),
        personal: n.userId !== null,
      })),
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/notifications');
  }
});

app.patch('/api/me/notifications/:id/read', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, req.dbUser!.id)));
    res.json({ ok: true });
  } catch (error) {
    handleDbError(res, error, 'PATCH /api/me/notifications/:id/read');
  }
});

app.get('/api/me/study-lists', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(studyLists)
      .where(eq(studyLists.userId, req.dbUser!.id))
      .orderBy(desc(studyLists.updatedAt));
    res.json({
      lists: rows.map((r) => ({
        ...r,
        documentIds: safeJsonParse(r.documentSlugsJson, []),
      })),
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/study-lists');
  }
});

app.get('/api/me/mock-results', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(mockResults)
      .where(eq(mockResults.userId, req.dbUser!.id))
      .orderBy(desc(mockResults.createdAt));
    res.json({
      results: rows.map((r) => ({
        id: String(r.id),
        examId: r.examSlug,
        examTitle: r.examTitle,
        date: r.createdAt.toISOString(),
        scoreOutOf20: r.scoreOutOf20,
        correctCount: r.correctCount,
        totalQuestions: r.totalQuestions,
        timeSpentSeconds: r.timeSpentSeconds,
        answers: safeJsonParse(r.answersJson, {}),
      })),
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/mock-results');
  }
});

// Server-side auto-graded mock exam submission
app.post('/api/mock-exams/:slug/submit', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim().slice(0, 120);
    const [exam] = await db.select().from(mockExams).where(eq(mockExams.slug, slug)).limit(1);
    if (!exam) {
      res.status(404).json({ error: 'Simulado não encontrado.' });
      return;
    }

    const questions = safeJsonParse<StoredQuestion[]>(exam.questionsJson, []);
    if (questions.length === 0) {
      res.status(400).json({ error: 'Este simulado não tem questões disponíveis.' });
      return;
    }

    const rawAnswers = req.body.answers && typeof req.body.answers === 'object' ? (req.body.answers as Record<string, unknown>) : {};
    const timeSpentSeconds = Math.max(0, Math.min(36000, Math.round(Number(req.body.timeSpentSeconds) || 0)));

    let correctCount = 0;
    const sanitizedAnswers: Record<string, number> = {};
    const review = questions.map((q) => {
      const selected = typeof rawAnswers[q.id] === 'number' ? Math.round(rawAnswers[q.id] as number) : -1;
      sanitizedAnswers[q.id] = selected;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) correctCount += 1;
      return {
        id: q.id,
        topic: q.topic,
        question: q.question,
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
        options: q.options,
      };
    });

    const totalQuestions = questions.length;
    const scoreOutOf20 = Math.round((correctCount / totalQuestions) * 200) / 10;

    const [created] = await db
      .insert(mockResults)
      .values({
        userId: req.dbUser!.id,
        examSlug: exam.slug,
        examTitle: exam.title,
        scoreOutOf20,
        correctCount,
        totalQuestions,
        timeSpentSeconds,
        answersJson: JSON.stringify(sanitizedAnswers),
      })
      .returning();

    await db
      .update(mockExams)
      .set({ attempts: sql`${mockExams.attempts} + 1` })
      .where(eq(mockExams.id, exam.id));

    await db.insert(notifications).values({
      userId: req.dbUser!.id,
      title: `Resultado: ${exam.title}`,
      message: `Classificação obtida: ${scoreOutOf20.toFixed(1)}/20 (${correctCount}/${totalQuestions} respostas correctas).`,
      category: 'Simulado',
      targetView: 'results',
    });

    await logActivity(
      req.dbUser!.id,
      'FINISH_MOCK_EXAM',
      'mock_result',
      String(created.id),
      `${exam.title} (${scoreOutOf20.toFixed(1)}/20)`
    );

    res.status(201).json({
      result: {
        id: String(created.id),
        examId: exam.slug,
        examTitle: exam.title,
        date: created.createdAt.toISOString(),
        scoreOutOf20,
        correctCount,
        totalQuestions,
        timeSpentSeconds,
        answers: sanitizedAnswers,
      },
      review,
    });
  } catch (error) {
    handleDbError(res, error, 'POST /api/mock-exams/:slug/submit');
  }
});

app.post('/api/me/mock-results', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const examSlug = String(req.body.examId || '').trim().slice(0, 120);
    const examTitle = String(req.body.examTitle || '').trim().slice(0, 180);
    const scoreOutOf20 = Number(req.body.scoreOutOf20);
    const correctCount = Number(req.body.correctCount);
    const totalQuestions = Number(req.body.totalQuestions);
    const timeSpentSeconds = Number(req.body.timeSpentSeconds);

    if (!examSlug || !examTitle || !Number.isFinite(scoreOutOf20)) {
      res.status(400).json({ error: 'Dados do resultado inválidos.' });
      return;
    }

    const [created] = await db
      .insert(mockResults)
      .values({
        userId: req.dbUser!.id,
        examSlug,
        examTitle,
        scoreOutOf20: Math.max(0, Math.min(20, scoreOutOf20)),
        correctCount: Math.max(0, Math.round(correctCount || 0)),
        totalQuestions: Math.max(1, Math.round(totalQuestions || 1)),
        timeSpentSeconds: Math.max(0, Math.round(timeSpentSeconds || 0)),
        answersJson: JSON.stringify(req.body.answers || {}),
      })
      .returning();

    await logActivity(req.dbUser!.id, 'FINISH_MOCK_EXAM', 'mock_result', String(created.id), examTitle);
    res.status(201).json({ id: String(created.id) });
  } catch (error) {
    handleDbError(res, error, 'POST /api/me/mock-results');
  }
});

app.post('/api/documents', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim().slice(0, 180) : '';
    const category = typeof req.body.category === 'string' ? req.body.category.trim().slice(0, 60) : 'Sebenta';
    const universityAcronym = typeof req.body.universityAcronym === 'string' ? req.body.universityAcronym.trim().toUpperCase().slice(0, 16) : 'UAN';
    const subjectName = typeof req.body.subjectName === 'string' ? req.body.subjectName.trim().slice(0, 100) : 'Geral';
    const description = typeof req.body.description === 'string' ? req.body.description.trim().slice(0, 1000) : '';
    if (!title) {
      res.status(400).json({ error: 'O título do documento é obrigatório.' });
      return;
    }

    const uniRow = await db
      .select()
      .from(universities)
      .where(eq(universities.acronym, universityAcronym))
      .limit(1);

    const status =
      req.dbUser!.role === 'admin' || req.dbUser!.role === 'professor' ? 'Aprovado' : 'Pendente';
    const slug = `${slugify(title)}-${Date.now().toString(36)}`;

    const [created] = await db
      .insert(documents)
      .values({
        slug,
        title,
        shortTitle: title.slice(0, 32),
        category,
        universityId: uniRow[0]?.id ?? null,
        universityAcronym,
        facultyName: typeof req.body.facultyName === 'string' ? req.body.facultyName.slice(0, 120) : 'Estúdio Gráfico',
        courseName: typeof req.body.courseName === 'string' ? req.body.courseName.slice(0, 120) : 'Material Visual',
        subjectSlug: slugify(subjectName),
        subjectName,
        year: Number(req.body.year) || new Date().getFullYear(),
        semester: typeof req.body.semester === 'string' ? req.body.semester.slice(0, 20) : '2026',
        pages: Math.max(1, Number(req.body.pages) || 1),
        fileSize: typeof req.body.fileSize === 'string' ? req.body.fileSize.slice(0, 24) : '0.4 MB',
        author: req.dbUser!.name,
        uploadedByUserId: req.dbUser!.id,
        description,
        status,
        pdfPagesJson: JSON.stringify(Array.isArray(req.body.pdfPages) ? req.body.pdfPages : []),
      })
      .returning();

    await logActivity(req.dbUser!.id, 'CREATE_DOCUMENT', 'document', created.slug, title);
    res.status(201).json({ id: created.slug, dbId: created.id, status: created.status });
  } catch (error) {
    handleDbError(res, error, 'POST /api/documents');
  }
});

app.post('/api/posts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim().slice(0, 180) : '';
    const content = typeof req.body.content === 'string' ? req.body.content.trim().slice(0, 4000) : '';
    const topic = typeof req.body.topic === 'string' ? req.body.topic.trim().slice(0, 40) : 'Dúvida';
    const subjectName = typeof req.body.subjectName === 'string' ? req.body.subjectName.trim().slice(0, 80) : 'Geral';
    if (!title || !content) {
      res.status(400).json({ error: 'Título e conteúdo são obrigatórios.' });
      return;
    }

    const initials =
      req.dbUser!.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('') || 'ES';

    const [created] = await db
      .insert(communityPosts)
      .values({
        authorUserId: req.dbUser!.id,
        authorName: req.dbUser!.name,
        authorInitials: initials,
        authorCourse: req.dbUser!.courseSlug,
        authorUniversity: req.dbUser!.universitySlug.toUpperCase(),
        topic,
        title,
        content,
        subjectName,
      })
      .returning();

    await logActivity(req.dbUser!.id, 'CREATE_POST', 'community_post', String(created.id), title);
    res.status(201).json({
      post: {
        id: String(created.id),
        authorId: String(req.dbUser!.id),
        authorName: created.authorName,
        authorInitials: created.authorInitials,
        authorCourse: created.authorCourse,
        authorUniversity: created.authorUniversity,
        createdAt: created.createdAt.toISOString(),
        topic: created.topic,
        title: created.title,
        content: created.content,
        subjectName: created.subjectName,
        upvotes: created.upvotes,
        comments: [],
      },
    });
  } catch (error) {
    handleDbError(res, error, 'POST /api/posts');
  }
});

app.post('/api/posts/:id/upvote', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId)) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    const existing = await db
      .select()
      .from(postUpvotes)
      .where(and(eq(postUpvotes.userId, req.dbUser!.id), eq(postUpvotes.postId, postId)))
      .limit(1);

    if (existing.length > 0) {
      await db
        .delete(postUpvotes)
        .where(and(eq(postUpvotes.userId, req.dbUser!.id), eq(postUpvotes.postId, postId)));
      const [updated] = await db
        .update(communityPosts)
        .set({ upvotes: sql`GREATEST(${communityPosts.upvotes} - 1, 0)` })
        .where(eq(communityPosts.id, postId))
        .returning({ upvotes: communityPosts.upvotes });
      res.json({ upvotes: updated?.upvotes ?? 0, voted: false });
      return;
    }

    await db.insert(postUpvotes).values({ userId: req.dbUser!.id, postId });
    const [updated] = await db
      .update(communityPosts)
      .set({ upvotes: sql`${communityPosts.upvotes} + 1` })
      .where(eq(communityPosts.id, postId))
      .returning({ upvotes: communityPosts.upvotes });

    res.json({ upvotes: updated?.upvotes ?? 0, voted: true });
  } catch (error) {
    handleDbError(res, error, 'POST /api/posts/:id/upvote');
  }
});

app.post('/api/posts/:id/comments', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const postId = Number(req.params.id);
    const content = typeof req.body.content === 'string' ? req.body.content.trim().slice(0, 1500) : '';
    if (!Number.isInteger(postId) || !content) {
      res.status(400).json({ error: 'Comentário inválido.' });
      return;
    }

    const [post] = await db.select().from(communityPosts).where(eq(communityPosts.id, postId)).limit(1);
    if (!post) {
      res.status(404).json({ error: 'Publicação não encontrada.' });
      return;
    }

    const initials =
      req.dbUser!.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('') || 'ES';

    const existingComments = safeJsonParse<Record<string, unknown>[]>(post.commentsJson, []);
    const newComment = {
      id: `c-${Date.now()}`,
      authorName: req.dbUser!.name,
      authorInitials: initials,
      authorUniversity: req.dbUser!.universitySlug.toUpperCase(),
      createdAt: new Date().toISOString().slice(0, 10),
      content,
      helpfulCount: 0,
    };

    const nextComments = [...existingComments, newComment];
    await db
      .update(communityPosts)
      .set({ commentsJson: JSON.stringify(nextComments) })
      .where(eq(communityPosts.id, postId));

    res.status(201).json({ comment: newComment, comments: nextComments });
  } catch (error) {
    handleDbError(res, error, 'POST /api/posts/:id/comments');
  }
});

app.get('/api/me/activity', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.userId, req.dbUser!.id))
      .orderBy(desc(activityLogs.createdAt))
      .limit(30);
    res.json({ activities: rows });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/activity');
  }
});

/* ---------------- Admin & Professor Protected Routes ---------------- */

app.post('/api/universities', requireAuth, requireRole(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const acronym = typeof req.body.acronym === 'string' ? req.body.acronym.trim().toUpperCase().slice(0, 16) : '';
    const name = typeof req.body.name === 'string' ? req.body.name.trim().slice(0, 160) : '';
    const city = typeof req.body.city === 'string' ? req.body.city.trim().slice(0, 80) : 'Luanda';
    const type = req.body.type === 'Pública' ? 'Pública' : 'Privada';
    if (!acronym || !name) {
      res.status(400).json({ error: 'Sigla e nome são obrigatórios.' });
      return;
    }
    const slug = `${slugify(acronym)}-${Date.now().toString(36).slice(-3)}`;
    const [created] = await db
      .insert(universities)
      .values({
        slug,
        acronym,
        name,
        city,
        type,
        description: typeof req.body.description === 'string' ? req.body.description.slice(0, 400) : '',
      })
      .returning();
    await logActivity(req.dbUser!.id, 'CREATE_UNIVERSITY', 'university', created.slug, name);
    res.status(201).json({ university: { ...created, id: created.slug } });
  } catch (error) {
    handleDbError(res, error, 'POST /api/universities');
  }
});

app.patch('/api/documents/:slug/status', requireAuth, requireRole(['admin', 'professor']), async (req: AuthRequest, res: Response) => {
  try {
    const allowed = ['Aprovado', 'Pendente', 'Em revisão', 'Rejeitado'];
    const status = String(req.body.status || '');
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Estado inválido.' });
      return;
    }
    const slug = String(req.params.slug || '');
    const [updated] = await db
      .update(documents)
      .set({ status })
      .where(eq(documents.slug, slug))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Documento não encontrado.' });
      return;
    }
    await logActivity(req.dbUser!.id, 'UPDATE_DOC_STATUS', 'document', slug, status);
    res.json({ id: updated.slug, status: updated.status });
  } catch (error) {
    handleDbError(res, error, 'PATCH /api/documents/:slug/status');
  }
});

app.get('/api/admin/students', requireAuth, requireRole(['admin']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(users).orderBy(desc(users.createdAt)).limit(100);
    res.json({ students: rows });
  } catch (error) {
    handleDbError(res, error, 'GET /api/admin/students');
  }
});

app.patch('/api/admin/students/:id/status', requireAuth, requireRole(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const status = req.body.status === 'Suspenso' ? 'Suspenso' : 'Ativo';
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    const [updated] = await db.update(users).set({ status }).where(eq(users.id, id)).returning();
    if (!updated) {
      res.status(404).json({ error: 'Utilizador não encontrado.' });
      return;
    }
    res.json({ student: updated });
  } catch (error) {
    handleDbError(res, error, 'PATCH /api/admin/students/:id/status');
  }
});

app.get('/api/admin/reports', requireAuth, requireRole(['admin']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(adminReports).orderBy(desc(adminReports.createdAt));
    res.json({ reports: rows });
  } catch (error) {
    handleDbError(res, error, 'GET /api/admin/reports');
  }
});

app.get('/api/admin/stats', requireAuth, requireRole(['admin', 'professor']), async (_req: AuthRequest, res: Response) => {
  try {
    const [uniCount] = await db.select({ count: sql<number>`count(*)::int` }).from(universities);
    const [docCount] = await db.select({ count: sql<number>`count(*)::int` }).from(documents);
    const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
    const [pendingCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(documents)
      .where(eq(documents.status, 'Pendente'));

    res.json({
      universities: uniCount?.count ?? 0,
      documents: docCount?.count ?? 0,
      users: userCount?.count ?? 0,
      pendingDocuments: pendingCount?.count ?? 0,
    });
  } catch (error) {
    handleDbError(res, error, 'GET /api/admin/stats');
  }
});

/* ---------------- Graphic Studio Designs & Public Gallery ---------------- */

function serializeDesign(d: typeof designs.$inferSelect, includePages = false) {
  return {
    id: d.id,
    slug: d.slug,
    shareToken: d.privacy === 'private' ? undefined : d.shareToken,
    userId: d.userId,
    authorName: d.authorName,
    title: d.title,
    category: d.category,
    templateKey: d.templateKey,
    description: d.description,
    preset: d.preset,
    width: d.width,
    height: d.height,
    privacy: d.privacy,
    allowDuplicate: d.allowDuplicate,
    previewBg: d.previewBg,
    previewAccent: d.previewAccent,
    likesCount: d.likesCount,
    favoritesCount: d.favoritesCount,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
    pages: includePages ? safeJsonParse(d.pagesJson, []) : undefined,
  };
}

app.get('/api/designs/public', async (req: Request, res: Response) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const conditions = [eq(designs.privacy, 'public')];
    if (category && category !== 'todos') {
      conditions.push(eq(designs.category, category));
    }
    if (q) {
      conditions.push(
        or(
          ilike(designs.title, `%${q}%`),
          ilike(designs.description, `%${q}%`),
          ilike(designs.authorName, `%${q}%`)
        )!
      );
    }

    const rows = await db
      .select()
      .from(designs)
      .where(and(...conditions))
      .orderBy(desc(designs.likesCount), desc(designs.updatedAt))
      .limit(60);

    res.json({ designs: rows.map((d) => serializeDesign(d, false)) });
  } catch (error) {
    handleDbError(res, error, 'GET /api/designs/public');
  }
});

app.get('/api/designs/share/:token', async (req: Request, res: Response) => {
  try {
    const token = String(req.params.token || '').trim();
    const [design] = await db
      .select()
      .from(designs)
      .where(eq(designs.shareToken, token))
      .limit(1);
    if (!design) {
      res.status(404).json({ error: 'Design partilhado não encontrado.' });
      return;
    }
    if (design.privacy === 'private') {
      res.status(403).json({ error: 'Este design é privado.' });
      return;
    }
    res.json({ design: serializeDesign(design, true) });
  } catch (error) {
    handleDbError(res, error, 'GET /api/designs/share/:token');
  }
});

app.get('/api/me/designs', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(designs)
      .where(eq(designs.userId, req.dbUser!.id))
      .orderBy(desc(designs.updatedAt))
      .limit(80);
    res.json({ designs: rows.map((d) => ({ ...serializeDesign(d, true), shareToken: d.shareToken })) });
  } catch (error) {
    handleDbError(res, error, 'GET /api/me/designs');
  }
});

app.get('/api/designs/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const [design] = await db.select().from(designs).where(eq(designs.slug, slug)).limit(1);
    if (!design) {
      res.status(404).json({ error: 'Design não encontrado.' });
      return;
    }
    if (design.privacy === 'private') {
      res.status(403).json({ error: 'Este design é privado.' });
      return;
    }
    res.json({ design: serializeDesign(design, true) });
  } catch (error) {
    handleDbError(res, error, 'GET /api/designs/:slug');
  }
});

app.post('/api/designs', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const title = typeof req.body.title === 'string' && req.body.title.trim() ? req.body.title.trim().slice(0, 140) : 'Novo Design';
    const categoryAllowed = ['pre-universitario', 'universitario', 'criacao-livre'];
    const category = categoryAllowed.includes(req.body.category) ? req.body.category : 'universitario';
    const privacyAllowed = ['private', 'public', 'unlisted'];
    const privacy = privacyAllowed.includes(req.body.privacy) ? req.body.privacy : 'private';
    const allowDuplicate = req.body.allowDuplicate !== false;
    const preset = typeof req.body.preset === 'string' ? req.body.preset.slice(0, 40) : 'a4-portrait';
    const width = Math.max(100, Math.min(4000, Number(req.body.width) || 794));
    const height = Math.max(100, Math.min(4000, Number(req.body.height) || 1123));
    const pagesJson = JSON.stringify(Array.isArray(req.body.pages) ? req.body.pages : []);
    const description = typeof req.body.description === 'string' ? req.body.description.trim().slice(0, 500) : '';
    const templateKey = typeof req.body.templateKey === 'string' ? req.body.templateKey.trim().slice(0, 80) : '';
    const previewBg = typeof req.body.previewBg === 'string' ? req.body.previewBg.slice(0, 32) : '#0E4D8B';
    const previewAccent = typeof req.body.previewAccent === 'string' ? req.body.previewAccent.slice(0, 32) : '#D97706';

    const slug = `${slugify(title)}-${Date.now().toString(36)}`;
    const shareToken = `sh-${crypto.randomBytes(6).toString('hex')}`;

    const [created] = await db
      .insert(designs)
      .values({
        slug,
        shareToken,
        userId: req.dbUser!.id,
        authorName: req.dbUser!.name,
        title,
        category,
        templateKey,
        description,
        preset,
        width,
        height,
        privacy,
        allowDuplicate,
        pagesJson,
        previewBg,
        previewAccent,
      })
      .returning();

    await logActivity(req.dbUser!.id, 'CREATE_DESIGN', 'design', created.slug, title);
    res.status(201).json({ design: { ...serializeDesign(created, true), shareToken: created.shareToken } });
  } catch (error) {
    handleDbError(res, error, 'POST /api/designs');
  }
});

app.put('/api/designs/:slug', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const [existing] = await db.select().from(designs).where(eq(designs.slug, slug)).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Design não encontrado.' });
      return;
    }
    if (existing.userId !== req.dbUser!.id && req.dbUser!.role !== 'admin') {
      res.status(403).json({ error: 'Sem permissão para editar este design.' });
      return;
    }

    const privacyAllowed = ['private', 'public', 'unlisted'];
    const categoryAllowed = ['pre-universitario', 'universitario', 'criacao-livre'];

    const [updated] = await db
      .update(designs)
      .set({
        title: typeof req.body.title === 'string' && req.body.title.trim() ? req.body.title.trim().slice(0, 140) : existing.title,
        category: categoryAllowed.includes(req.body.category) ? req.body.category : existing.category,
        description: typeof req.body.description === 'string' ? req.body.description.trim().slice(0, 500) : existing.description,
        privacy: privacyAllowed.includes(req.body.privacy) ? req.body.privacy : existing.privacy,
        allowDuplicate: typeof req.body.allowDuplicate === 'boolean' ? req.body.allowDuplicate : existing.allowDuplicate,
        pagesJson: Array.isArray(req.body.pages) ? JSON.stringify(req.body.pages) : existing.pagesJson,
        preset: typeof req.body.preset === 'string' ? req.body.preset.slice(0, 40) : existing.preset,
        width: Number.isFinite(Number(req.body.width)) ? Math.max(100, Math.min(4000, Number(req.body.width))) : existing.width,
        height: Number.isFinite(Number(req.body.height)) ? Math.max(100, Math.min(4000, Number(req.body.height))) : existing.height,
        updatedAt: new Date(),
      })
      .where(eq(designs.id, existing.id))
      .returning();

    res.json({ design: { ...serializeDesign(updated, true), shareToken: updated.shareToken } });
  } catch (error) {
    handleDbError(res, error, 'PUT /api/designs/:slug');
  }
});

app.delete('/api/designs/:slug', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const [existing] = await db.select().from(designs).where(eq(designs.slug, slug)).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Design não encontrado.' });
      return;
    }
    if (existing.userId !== req.dbUser!.id && req.dbUser!.role !== 'admin') {
      res.status(403).json({ error: 'Sem permissão para eliminar este design.' });
      return;
    }
    await db.delete(designs).where(eq(designs.id, existing.id));
    res.json({ deleted: true });
  } catch (error) {
    handleDbError(res, error, 'DELETE /api/designs/:slug');
  }
});

app.post('/api/designs/:slug/duplicate', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const [source] = await db.select().from(designs).where(eq(designs.slug, slug)).limit(1);
    if (!source) {
      res.status(404).json({ error: 'Design não encontrado.' });
      return;
    }
    const isOwner = source.userId === req.dbUser!.id;
    if (!isOwner && (source.privacy === 'private' || !source.allowDuplicate)) {
      res.status(403).json({ error: 'Este design não permite duplicação.' });
      return;
    }

    const newSlug = `${slugify(source.title)}-copia-${Date.now().toString(36)}`;
    const shareToken = `sh-${crypto.randomBytes(6).toString('hex')}`;
    const [created] = await db
      .insert(designs)
      .values({
        slug: newSlug,
        shareToken,
        userId: req.dbUser!.id,
        authorName: req.dbUser!.name,
        title: `${source.title} (Cópia)`,
        category: source.category,
        templateKey: source.templateKey,
        description: source.description,
        preset: source.preset,
        width: source.width,
        height: source.height,
        privacy: 'private', // Always private by default on clone
        allowDuplicate: true,
        pagesJson: source.pagesJson,
        previewBg: source.previewBg,
        previewAccent: source.previewAccent,
      })
      .returning();

    res.status(201).json({ design: { ...serializeDesign(created, true), shareToken: created.shareToken } });
  } catch (error) {
    handleDbError(res, error, 'POST /api/designs/:slug/duplicate');
  }
});

app.post('/api/designs/:slug/like', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const [design] = await db.select().from(designs).where(eq(designs.slug, slug)).limit(1);
    if (!design || design.privacy === 'private') {
      res.status(404).json({ error: 'Design não encontrado.' });
      return;
    }
    const existing = await db
      .select()
      .from(designLikes)
      .where(and(eq(designLikes.userId, req.dbUser!.id), eq(designLikes.designId, design.id)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(designLikes).where(and(eq(designLikes.userId, req.dbUser!.id), eq(designLikes.designId, design.id)));
      const [u] = await db
        .update(designs)
        .set({ likesCount: sql`GREATEST(${designs.likesCount} - 1, 0)` })
        .where(eq(designs.id, design.id))
        .returning({ likesCount: designs.likesCount });
      res.json({ liked: false, likesCount: u?.likesCount ?? 0 });
      return;
    }

    await db.insert(designLikes).values({ userId: req.dbUser!.id, designId: design.id });
    const [u] = await db
      .update(designs)
      .set({ likesCount: sql`${designs.likesCount} + 1` })
      .where(eq(designs.id, design.id))
      .returning({ likesCount: designs.likesCount });
    res.json({ liked: true, likesCount: u?.likesCount ?? 0 });
  } catch (error) {
    handleDbError(res, error, 'POST /api/designs/:slug/like');
  }
});

app.post('/api/designs/:slug/favorite', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const [design] = await db.select().from(designs).where(eq(designs.slug, slug)).limit(1);
    if (!design || design.privacy === 'private') {
      res.status(404).json({ error: 'Design não encontrado.' });
      return;
    }
    const existing = await db
      .select()
      .from(designFavorites)
      .where(and(eq(designFavorites.userId, req.dbUser!.id), eq(designFavorites.designId, design.id)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(designFavorites).where(and(eq(designFavorites.userId, req.dbUser!.id), eq(designFavorites.designId, design.id)));
      const [u] = await db
        .update(designs)
        .set({ favoritesCount: sql`GREATEST(${designs.favoritesCount} - 1, 0)` })
        .where(eq(designs.id, design.id))
        .returning({ favoritesCount: designs.favoritesCount });
      res.json({ favorited: false, favoritesCount: u?.favoritesCount ?? 0 });
      return;
    }

    await db.insert(designFavorites).values({ userId: req.dbUser!.id, designId: design.id });
    const [u] = await db
      .update(designs)
      .set({ favoritesCount: sql`${designs.favoritesCount} + 1` })
      .where(eq(designs.id, design.id))
      .returning({ favoritesCount: designs.favoritesCount });
    res.json({ favorited: true, favoritesCount: u?.favoritesCount ?? 0 });
  } catch (error) {
    handleDbError(res, error, 'POST /api/designs/:slug/favorite');
  }
});

app.post('/api/designs/:slug/report', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const reason = typeof req.body.reason === 'string' ? req.body.reason.trim().slice(0, 400) : '';
    if (!reason) {
      res.status(400).json({ error: 'Indique o motivo da denúncia.' });
      return;
    }
    const [design] = await db.select().from(designs).where(eq(designs.slug, slug)).limit(1);
    if (!design || design.privacy === 'private') {
      res.status(404).json({ error: 'Design não encontrado.' });
      return;
    }
    await db.insert(designReports).values({
      designId: design.id,
      reportedByUserId: req.dbUser!.id,
      reason,
      status: 'Aberta',
    });
    res.status(201).json({ reported: true });
  } catch (error) {
    handleDbError(res, error, 'POST /api/designs/:slug/report');
  }
});

app.get('/api/admin/design-reports', requireAuth, requireRole(['admin', 'professor']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select({
        id: designReports.id,
        designSlug: designs.slug,
        designTitle: designs.title,
        reason: designReports.reason,
        status: designReports.status,
        createdAt: designReports.createdAt,
      })
      .from(designReports)
      .innerJoin(designs, eq(designReports.designId, designs.id))
      .orderBy(desc(designReports.createdAt));
    res.json({ reports: rows });
  } catch (error) {
    handleDbError(res, error, 'GET /api/admin/design-reports');
  }
});

/* ---------------- Frontend Integration (Vite / Static) ---------------- */

const PORT = Number(process.env['PORT'] || 3000);

async function startServer() {
  if (process.env['NODE_ENV'] === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EXAVO full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
