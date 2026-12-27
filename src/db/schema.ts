import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name').notNull().default('Estudante'),
  role: text('role').notNull().default('student'), // 'student' | 'professor' | 'admin'
  track: text('track').notNull().default('pre-universitario'), // 'pre-universitario' | 'universitario'
  bio: text('bio').notNull().default(''),
  yearLabel: text('year_label').notNull().default('1.º Ano'),
  universitySlug: text('university_slug').notNull().default('uan'),
  courseSlug: text('course_slug').notNull().default('c-inf-uan'),
  avatarUrl: text('avatar_url').notNull().default(''),
  status: text('status').notNull().default('Ativo'), // 'Ativo' | 'Suspenso'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const universities = pgTable('universities', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  acronym: text('acronym').notNull(),
  name: text('name').notNull(),
  city: text('city').notNull(),
  type: text('type').notNull().default('Pública'), // 'Pública' | 'Privada'
  founded: integer('founded').notNull().default(2000),
  facultiesCount: integer('faculties_count').notNull().default(0),
  coursesCount: integer('courses_count').notNull().default(0),
  documentsCount: integer('documents_count').notNull().default(0),
  studentsCount: integer('students_count').notNull().default(0),
  description: text('description').notNull().default(''),
  accentColor: text('accent_color').notNull().default('#0E4D8B'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const faculties = pgTable('faculties', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  universityId: integer('university_id')
    .references(() => universities.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  acronym: text('acronym').notNull(),
  dean: text('dean').notNull().default(''),
  coursesCount: integer('courses_count').notNull().default(0),
  documentsCount: integer('documents_count').notNull().default(0),
});

export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  universityId: integer('university_id')
    .references(() => universities.id, { onDelete: 'cascade' })
    .notNull(),
  facultyId: integer('faculty_id').references(() => faculties.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  degree: text('degree').notNull().default('Licenciatura'),
  durationYears: integer('duration_years').notNull().default(4),
  subjectsCount: integer('subjects_count').notNull().default(0),
  documentsCount: integer('documents_count').notNull().default(0),
  description: text('description').notNull().default(''),
});

export const subjects = pgTable('subjects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  code: text('code').notNull(),
  semester: text('semester').notNull().default('1.º Sem.'),
  credits: integer('credits').notNull().default(6),
  documentsCount: integer('documents_count').notNull().default(0),
  examsCount: integer('exams_count').notNull().default(0),
  syllabusJson: text('syllabus_json').notNull().default('[]'),
});

export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  shortTitle: text('short_title').notNull(),
  category: text('category').notNull(),
  universityId: integer('university_id').references(() => universities.id, { onDelete: 'set null' }),
  universityAcronym: text('university_acronym').notNull().default('UAN'),
  facultyName: text('faculty_name').notNull().default(''),
  courseName: text('course_name').notNull().default(''),
  subjectSlug: text('subject_slug').notNull().default(''),
  subjectName: text('subject_name').notNull().default('Geral'),
  year: integer('year').notNull().default(2026),
  semester: text('semester').notNull().default('1.º Sem.'),
  pages: integer('pages').notNull().default(1),
  fileSize: text('file_size').notNull().default('0.5 MB'),
  downloads: integer('downloads').notNull().default(0),
  rating: doublePrecision('rating').notNull().default(4.5),
  author: text('author').notNull().default('EXAVO'),
  uploadedByUserId: integer('uploaded_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  coverType: text('cover_type').notNull().default('editorial'),
  coverColor: text('cover_color').notNull().default('#0E4D8B'),
  description: text('description').notNull().default(''),
  status: text('status').notNull().default('Pendente'), // 'Aprovado' | 'Pendente' | 'Em revisão' | 'Rejeitado'
  pdfPagesJson: text('pdf_pages_json').notNull().default('[]'),
  isPopular: boolean('is_popular').notNull().default(false),
  isRecent: boolean('is_recent').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const mockExams = pgTable('mock_exams', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  universityAcronym: text('university_acronym').notNull().default('UAN'),
  subjectName: text('subject_name').notNull(),
  year: integer('year').notNull().default(2025),
  durationMinutes: integer('duration_minutes').notNull().default(60),
  difficulty: text('difficulty').notNull().default('Intermédio'),
  attempts: integer('attempts').notNull().default(0),
  questionsJson: text('questions_json').notNull().default('[]'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const mockResults = pgTable('mock_results', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  examSlug: text('exam_slug').notNull(),
  examTitle: text('exam_title').notNull(),
  scoreOutOf20: doublePrecision('score_out_of_20').notNull(),
  correctCount: integer('correct_count').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  timeSpentSeconds: integer('time_spent_seconds').notNull(),
  answersJson: text('answers_json').notNull().default('{}'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const favorites = pgTable(
  'favorites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    documentSlug: text('document_slug').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('favorites_user_doc_idx').on(table.userId, table.documentSlug)]
);

export const personalNotes = pgTable('personal_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  subjectName: text('subject_name').notNull().default('Geral'),
  content: text('content').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const studyLists = pgTable('study_lists', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  documentSlugsJson: text('document_slugs_json').notNull().default('[]'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const communityPosts = pgTable('community_posts', {
  id: serial('id').primaryKey(),
  authorUserId: integer('author_user_id').references(() => users.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull(),
  authorInitials: text('author_initials').notNull().default('ES'),
  authorCourse: text('author_course').notNull().default(''),
  authorUniversity: text('author_university').notNull().default('UAN'),
  topic: text('topic').notNull().default('Dúvida'),
  title: text('title').notNull(),
  content: text('content').notNull(),
  subjectName: text('subject_name').notNull().default('Geral'),
  upvotes: integer('upvotes').notNull().default(0),
  commentsJson: text('comments_json').notNull().default('[]'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const adminReports = pgTable('admin_reports', {
  id: serial('id').primaryKey(),
  documentTitle: text('document_title').notNull(),
  reportedBy: text('reported_by').notNull(),
  reason: text('reason').notNull(),
  severity: text('severity').notNull().default('Média'),
  status: text('status').notNull().default('Aberta'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull().default(''),
  details: text('details').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  message: text('message').notNull(),
  category: text('category').notNull().default('Sistema'),
  isRead: boolean('is_read').notNull().default(false),
  targetView: text('target_view').notNull().default('dashboard'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const readingHistory = pgTable(
  'reading_history',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    documentSlug: text('document_slug').notNull(),
    documentTitle: text('document_title').notNull(),
    subjectName: text('subject_name').notNull().default('Geral'),
    universityAcronym: text('university_acronym').notNull().default('UAN'),
    lastPage: integer('last_page').notNull().default(1),
    progressPercent: integer('progress_percent').notNull().default(100),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('reading_history_user_doc_idx').on(table.userId, table.documentSlug)]
);

export const userDownloads = pgTable(
  'user_downloads',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    documentSlug: text('document_slug').notNull(),
    documentTitle: text('document_title').notNull(),
    fileSize: text('file_size').notNull().default('0.5 MB'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_downloads_user_doc_idx').on(table.userId, table.documentSlug)]
);

export const postUpvotes = pgTable(
  'post_upvotes',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    postId: integer('post_id')
      .references(() => communityPosts.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('post_upvotes_user_post_idx').on(table.userId, table.postId)]
);

export const designs = pgTable('designs', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  shareToken: text('share_token').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull().default('EXAVO'),
  title: text('title').notNull(),
  category: text('category').notNull().default('universitario'), // 'pre-universitario' | 'universitario' | 'criacao-livre'
  templateKey: text('template_key').notNull().default(''),
  description: text('description').notNull().default(''),
  preset: text('preset').notNull().default('a4-portrait'),
  width: integer('width').notNull().default(794),
  height: integer('height').notNull().default(1123),
  privacy: text('privacy').notNull().default('private'), // 'private' | 'public' | 'unlisted'
  allowDuplicate: boolean('allow_duplicate').notNull().default(true),
  pagesJson: text('pages_json').notNull().default('[]'),
  previewBg: text('preview_bg').notNull().default('#0E4D8B'),
  previewAccent: text('preview_accent').notNull().default('#D97706'),
  likesCount: integer('likes_count').notNull().default(0),
  favoritesCount: integer('favorites_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const designLikes = pgTable(
  'design_likes',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    designId: integer('design_id')
      .references(() => designs.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('design_likes_user_design_idx').on(table.userId, table.designId)]
);

export const designFavorites = pgTable(
  'design_favorites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    designId: integer('design_id')
      .references(() => designs.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('design_favorites_user_design_idx').on(table.userId, table.designId)]
);

export const designReports = pgTable('design_reports', {
  id: serial('id').primaryKey(),
  designId: integer('design_id')
    .references(() => designs.id, { onDelete: 'cascade' })
    .notNull(),
  reportedByUserId: integer('reported_by_user_id').references(() => users.id, { onDelete: 'set null' }),
  reason: text('reason').notNull(),
  status: text('status').notNull().default('Aberta'), // 'Aberta' | 'Resolvida' | 'Arquivada'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});


