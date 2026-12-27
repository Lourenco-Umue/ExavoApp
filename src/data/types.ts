export type StudioTab =
  | 'app'
  | 'editor'
  | 'admin'
  | 'prototype'
  | 'design-system'
  | 'wireframes'
  | 'docs';

export type DeviceMode = 'iphone' | 'android' | 'tablet' | 'expanded';

export type StudentTrack = 'pre-universitario' | 'universitario';

export type MobileScreenId =
  // A. Autenticação e Onboarding (1-10)
  | 'splash'
  | 'welcome'
  | 'onboarding'
  | 'register'
  | 'login'
  | 'forgot-password'
  | 'verify-email'
  | 'select-university'
  | 'select-course'
  | 'select-subjects'
  // B. Área Principal do Estudante (11-20)
  | 'home'
  | 'search'
  | 'search-results'
  | 'universities'
  | 'university-detail'
  | 'uni-compare'
  | 'faculties'
  | 'courses'
  | 'course-detail'
  | 'subjects'
  | 'subject-detail'
  | 'required-subjects'
  | 'study-plan'
  | 'progress'
  // C. Centro de Aprendizagem (Novo)
  | 'learn-hub'
  | 'learn-course'
  | 'learn-lesson'
  | 'flashcards'
  | 'exercises'
  // D. Assistente Académico (Protótipo UI)
  | 'tutor'
  // E. Biblioteca Digital (21-30)
  | 'library'
  | 'past-exams'
  | 'entrance-exams'
  | 'solutions'
  | 'handouts'
  | 'recent-docs'
  | 'popular-docs'
  | 'document-detail'
  | 'pdf-viewer'
  | 'document-options'
  // F. Área Pessoal (31-40)
  | 'favorites'
  | 'reading-history'
  | 'downloads'
  | 'study-lists'
  | 'personal-notes'
  | 'profile'
  | 'edit-profile'
  | 'notifications'
  | 'settings'
  | 'appearance'
  // G. Ferramentas de Estudo (41-47)
  | 'mock-exams'
  | 'mock-select'
  | 'mock-instructions'
  | 'mock-solve'
  | 'mock-timer'
  | 'mock-result'
  | 'mock-history'
  // H. Comunidade Académica (48-53)
  | 'community'
  | 'posts'
  | 'post-detail'
  | 'discussions'
  | 'create-post'
  | 'student-profile';

export type AdminScreenId =
  | 'admin-login'
  | 'admin-dashboard'
  | 'admin-universities'
  | 'admin-faculties'
  | 'admin-courses'
  | 'admin-subjects'
  | 'admin-lessons'
  | 'admin-exams'
  | 'admin-documents'
  | 'admin-approvals'
  | 'admin-pending'
  | 'admin-mock-exams'
  | 'admin-questions'
  | 'admin-solutions'
  | 'admin-contents'
  | 'admin-students'
  | 'admin-collaborators'
  | 'admin-categories'
  | 'admin-comments'
  | 'admin-reports'
  | 'admin-analytics'
  | 'admin-settings';

export type DocumentCategory =
  | 'Prova Anterior'
  | 'Exame de Admissão'
  | 'Prova de Frequência'
  | 'Prova de Exame'
  | 'Prova de Recurso'
  | 'Resolução'
  | 'Sebenta'
  | 'Manual'
  | 'Livro';

export interface University {
  id: string;
  acronym: string;
  name: string;
  city: string;
  type: 'Pública' | 'Privada';
  founded: number;
  facultiesCount: number;
  coursesCount: number;
  documentsCount: number;
  studentsCount: number;
  description: string;
  accentColor: string;
  followed?: boolean;
}

export interface Faculty {
  id: string;
  universityId: string;
  name: string;
  acronym: string;
  coursesCount: number;
  documentsCount: number;
  dean: string;
}

export interface Course {
  id: string;
  universityId: string;
  facultyId: string;
  name: string;
  degree: 'Licenciatura' | 'Mestrado' | 'Engenharia';
  durationYears: number;
  subjectsCount: number;
  documentsCount: number;
  description: string;
}

export interface Subject {
  id: string;
  courseId: string;
  name: string;
  code: string;
  semester: string;
  credits: number;
  documentsCount: number;
  examsCount: number;
  syllabus: string[];
}

export interface PdfPage {
  number: number;
  heading: string;
  sections: { title: string; content: string; formula?: string }[];
}

export interface AcademicDocument {
  id: string;
  title: string;
  shortTitle: string;
  category: DocumentCategory;
  universityId: string;
  universityAcronym: string;
  facultyName: string;
  courseName: string;
  subjectId: string;
  subjectName: string;
  year: number;
  semester: string;
  pages: number;
  fileSize: string;
  downloads: number;
  rating: number;
  author: string;
  uploadedAt: string;
  coverType: 'calculus' | 'law' | 'medicine' | 'editorial';
  coverColor: string;
  description: string;
  status: 'Aprovado' | 'Pendente' | 'Em revisão' | 'Rejeitado';
  pdfPages: PdfPage[];
  readProgress?: number; // 0-100
  isPopular?: boolean;
  isRecent?: boolean;
}

export interface MockQuestion {
  id: string;
  question: string;
  type?: 'multiple-choice' | 'written';
  options: string[];
  correctIndex: number;
  expectedAnswer?: string;
  explanation: string;
  topic: string;
}

export interface MockExam {
  id: string;
  title: string;
  universityAcronym: string;
  subjectName: string;
  year: number;
  durationMinutes: number;
  difficulty: 'Base' | 'Intermédio' | 'Exigente';
  attempts: number;
  questions: MockQuestion[];
}

export interface MockResult {
  id: string;
  examId: string;
  examTitle: string;
  date: string;
  scoreOutOf20: number;
  correctCount: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  answers: Record<string, number>;
  writtenAnswers?: Record<string, string>;
}

export interface CommunityComment {
  id: string;
  authorName: string;
  authorInitials: string;
  authorUniversity: string;
  createdAt: string;
  content: string;
  helpfulCount: number;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorCourse: string;
  authorUniversity: string;
  createdAt: string;
  topic: 'Dúvida' | 'Resolução' | 'Dica de Estudo' | 'Recurso';
  title: string;
  content: string;
  subjectName: string;
  upvotes: number;
  comments: CommunityComment[];
}

export interface OtherStudentProfile {
  id: string;
  name: string;
  initials: string;
  university: string;
  course: string;
  year: string;
  bio: string;
  sharedDocs: number;
  helpfulAnswers: number;
  followers: number;
  avatarUrl?: string;
}

export interface StudyList {
  id: string;
  name: string;
  description: string;
  documentIds: string[];
  updatedAt: string;
}

export interface PersonalNote {
  id: string;
  title: string;
  subjectName: string;
  updatedAt: string;
  content: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  category: 'Documento' | 'Comunidade' | 'Simulado' | 'Sistema';
  read: boolean;
  targetScreen?: MobileScreenId;
}

export interface AdminReport {
  id: string;
  documentTitle: string;
  reportedBy: string;
  reason: string;
  date: string;
  severity: 'Baixa' | 'Média' | 'Alta';
  status: 'Aberta' | 'Em análise' | 'Resolvida' | 'Arquivada';
}

export interface AdminStudent {
  id: string;
  name: string;
  email: string;
  university: string;
  course: string;
  joinedAt: string;
  downloads: number;
  status: 'Ativo' | 'Suspenso';
}

export interface AdminCollaborator {
  id: string;
  name: string;
  email: string;
  role: 'Administrador' | 'Moderador' | 'Curador' | 'Editor';
  universityScope: string;
  reviewedCount: number;
  status: 'Ativo' | 'Inativo';
}

export interface ScreenInventoryItem {
  index: number;
  id: MobileScreenId;
  group:
    | 'A. Autenticação e Onboarding'
    | 'B. Área Principal'
    | 'C. Centro de Aprendizagem'
    | 'D. Assistente Académico'
    | 'E. Biblioteca Digital'
    | 'F. Área Pessoal'
    | 'G. Ferramentas de Estudo'
    | 'H. Comunidade Académica';
  title: string;
  description: string;
}

export interface AdminScreenInventoryItem {
  index: number;
  id: AdminScreenId;
  title: string;
  section: string;
}

export interface StudentProfileState {
  name: string;
  email: string;
  bio: string;
  year: string;
  track: StudentTrack;
  finishedHighSchool: boolean;
  universityId: string;
  courseId: string;
  selectedSubjectIds: string[];
  avatarUrl: string;
}

export interface AppearancePrefs {
  readingTone: 'claro' | 'sepia' | 'noite';
  fontScale: 'pequeno' | 'padrao' | 'grande';
  compactCards: boolean;
  wifiOnlyDownloads: boolean;
  examReminders: boolean;
}
