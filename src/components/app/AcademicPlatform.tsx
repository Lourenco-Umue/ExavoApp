import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  FileText,
  GraduationCap,
  History,
  Home,
  MessageSquare,
  NotebookPen,
  Play,
  Plus,
  Search,
  Send,
  ThumbsUp,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import type {
  AcademicDocument,
  CommunityPost,
  Course,
  Faculty,
  MockResult,
  PersonalNote,
  Subject,
  University,
} from '../../data/types';
import { authFetch } from '../../lib/firebase';
import { DocumentReaderModal } from './DocumentReaderModal';

export type PlatformView =
  | 'dashboard'
  | 'universities'
  | 'courses'
  | 'library'
  | 'mock-exams'
  | 'results'
  | 'saved'
  | 'notes'
  | 'community'
  | 'notifications'
  | 'profile';

interface ApiMockExam {
  id: string;
  title: string;
  universityAcronym: string;
  subjectName: string;
  year: number;
  durationMinutes: number;
  difficulty: string;
  attempts: number;
  questionsCount: number;
  questions: {
    id: string;
    topic: string;
    question: string;
    options: string[];
  }[];
}

interface ReviewItem {
  id: string;
  topic: string;
  question: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
  options: string[];
}

interface HistoryRow {
  id: number;
  documentSlug: string;
  documentTitle: string;
  subjectName: string;
  universityAcronym: string;
  lastPage: number;
  progressPercent: number;
  updatedAt: string;
}

interface DownloadRow {
  id: number;
  documentSlug: string;
  documentTitle: string;
  fileSize: string;
  createdAt: string;
}

interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: string;
  isRead: boolean;
  targetView: string;
  createdAt: string;
  personal: boolean;
}

interface UserStats {
  totalExams: number;
  avgScore: number;
  bestScore: number;
  passRate: number;
  favoritesCount: number;
  downloadsCount: number;
  notesCount: number;
  historyCount: number;
}

export interface SyncedUserProfile {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: string;
  track: string;
  bio: string;
  yearLabel: string;
  universitySlug: string;
  courseSlug: string;
  avatarUrl: string;
  status: string;
}

interface AcademicPlatformProps {
  signedIn: boolean;
  dbUser: SyncedUserProfile | null;
  universities: University[];
  faculties: Faculty[];
  courses: Course[];
  subjects: Subject[];
  documents: AcademicDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<AcademicDocument[]>>;
  posts: CommunityPost[];
  setPosts: React.Dispatch<React.SetStateAction<CommunityPost[]>>;
  favoriteIds: string[];
  onToggleFavorite: (docId: string) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onUserUpdated: (user: SyncedUserProfile) => void;
  onOpenEditor: () => void;
  activeView?: PlatformView;
  onChangeView?: (v: PlatformView) => void;
  showToast: (msg: string) => void;
}

const NAV_ITEMS: { id: PlatformView; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Início', icon: <Home size={16} /> },
  { id: 'universities', label: 'Universidades', icon: <Building2 size={16} /> },
  { id: 'courses', label: 'Cursos e Disciplinas', icon: <GraduationCap size={16} /> },
  { id: 'library', label: 'Biblioteca e Provas', icon: <BookOpen size={16} /> },
  { id: 'mock-exams', label: 'Simulados', icon: <Play size={16} /> },
  { id: 'results', label: 'Resultados', icon: <BarChart3 size={16} /> },
  { id: 'saved', label: 'Favoritos e Histórico', icon: <Bookmark size={16} /> },
  { id: 'notes', label: 'Notas Pessoais', icon: <NotebookPen size={16} /> },
  { id: 'community', label: 'Comunidade', icon: <MessageSquare size={16} /> },
  { id: 'notifications', label: 'Notificações', icon: <Bell size={16} /> },
  { id: 'profile', label: 'Perfil e Conta', icon: <User size={16} /> },
];

export function AcademicPlatform({
  signedIn,
  dbUser,
  universities,
  faculties,
  courses,
  subjects,
  documents,
  setDocuments,
  posts,
  setPosts,
  favoriteIds,
  onToggleFavorite,
  onOpenAuth,
  onUserUpdated,
  onOpenEditor,
  activeView,
  onChangeView,
  showToast,
}: AcademicPlatformProps) {
  const [internalView, setInternalView] = useState<PlatformView>(activeView ?? 'dashboard');
  const view = activeView ?? internalView;
  const setView = (next: PlatformView) => {
    setInternalView(next);
    if (onChangeView) onChangeView(next);
  };
  const [globalSearch, setGlobalSearch] = useState('');

  // Universities filter/detail
  const [uniTypeFilter, setUniTypeFilter] = useState<'Todas' | 'Pública' | 'Privada'>('Todas');
  const [selectedUniId, setSelectedUniId] = useState<string | null>(null);

  // Courses filter
  const [courseUniFilter, setCourseUniFilter] = useState<string>('all');

  // Library filters + active reader
  const [libCategory, setLibCategory] = useState<string>('Todas');
  const [libUni, setLibUni] = useState<string>('all');
  const [readerDoc, setReaderDoc] = useState<AcademicDocument | null>(null);

  // Mock exams state (server-graded)
  const [exams, setExams] = useState<ApiMockExam[]>([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [activeExam, setActiveExam] = useState<ApiMockExam | null>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submittingExam, setSubmittingExam] = useState(false);
  const [examReview, setExamReview] = useState<{
    result: MockResult;
    review: ReviewItem[];
  } | null>(null);

  // Personal PostgreSQL records
  const [results, setResults] = useState<MockResult[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [downloads, setDownloads] = useState<DownloadRow[]>([]);
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [savedTab, setSavedTab] = useState<'favorites' | 'history' | 'downloads'>('favorites');

  // Notes form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('Matemática');
  const [noteContent, setNoteContent] = useState('');

  // Community form
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTopic, setNewPostTopic] = useState<'Dúvida' | 'Resolução' | 'Dica de Estudo' | 'Recurso'>('Dúvida');
  const [newPostSubject, setNewPostSubject] = useState('Matemática');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // Profile form
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editTrack, setEditTrack] = useState<'pre-universitario' | 'universitario'>('pre-universitario');
  const [editYear, setEditYear] = useState('1.º Ano');
  const [editUniSlug, setEditUniSlug] = useState('uan');
  const [editCourseSlug, setEditCourseSlug] = useState('c-inf-uan');
  const [savingProfile, setSavingProfile] = useState(false);

  // Load real mock exams + public notifications from PostgreSQL
  useEffect(() => {
    let active = true;
    const load = async () => {
      setExamsLoading(true);
      try {
        const [exRes, notRes] = await Promise.all([
          fetch('/api/mock-exams'),
          fetch('/api/notifications'),
        ]);
        if (!active) return;
        if (exRes.ok) {
          const data = (await exRes.json()) as { exams?: ApiMockExam[] };
          if (Array.isArray(data.exams)) setExams(data.exams);
        }
        if (notRes.ok && !signedIn) {
          const data = (await notRes.json()) as { notifications?: AppNotification[] };
          if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        }
      } finally {
        if (active) setExamsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [signedIn]);

  // Load authenticated user's PostgreSQL records
  const refreshUserData = async () => {
    if (!signedIn) {
      setResults([]);
      setStats(null);
      setHistory([]);
      setDownloads([]);
      setNotes([]);
      return;
    }
    try {
      const [resR, statsR, histR, dlR, notesR, notR] = await Promise.all([
        authFetch('/api/me/mock-results'),
        authFetch('/api/me/stats'),
        authFetch('/api/me/history'),
        authFetch('/api/me/downloads'),
        authFetch('/api/me/notes'),
        authFetch('/api/me/notifications'),
      ]);
      if (resR.ok) {
        const d = (await resR.json()) as { results?: MockResult[] };
        if (Array.isArray(d.results)) setResults(d.results);
      }
      if (statsR.ok) {
        const d = (await statsR.json()) as { stats: UserStats };
        setStats(d.stats);
      }
      if (histR.ok) {
        const d = (await histR.json()) as { history?: HistoryRow[] };
        if (Array.isArray(d.history)) setHistory(d.history);
      }
      if (dlR.ok) {
        const d = (await dlR.json()) as { downloads?: DownloadRow[] };
        if (Array.isArray(d.downloads)) setDownloads(d.downloads);
      }
      if (notesR.ok) {
        const d = (await notesR.json()) as { notes?: { id: number; title: string; subjectName: string; content: string; updatedAt: string }[] };
        if (Array.isArray(d.notes)) {
          setNotes(
            d.notes.map((n) => ({
              id: String(n.id),
              title: n.title,
              subjectName: n.subjectName,
              content: n.content,
              updatedAt: n.updatedAt,
            }))
          );
        }
      }
      if (notR.ok) {
        const d = (await notR.json()) as { notifications?: AppNotification[] };
        if (Array.isArray(d.notifications)) setNotifications(d.notifications);
      }
    } catch {
      showToast('Não foi possível actualizar alguns registos pessoais.');
    }
  };

  useEffect(() => {
    void refreshUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn]);

  useEffect(() => {
    if (!dbUser) return;
    setEditName(dbUser.name);
    setEditBio(dbUser.bio);
    setEditTrack(dbUser.track === 'universitario' ? 'universitario' : 'pre-universitario');
    setEditYear(dbUser.yearLabel);
    setEditUniSlug(dbUser.universitySlug);
    setEditCourseSlug(dbUser.courseSlug);
  }, [dbUser]);

  // Countdown timer for active mock exam
  useEffect(() => {
    if (!activeExam || examReview) return;
    if (secondsLeft <= 0) return;
    const t = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [activeExam, examReview, secondsLeft]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead && n.personal).length,
    [notifications]
  );

  const filteredUniversities = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return universities.filter((u) => {
      if (uniTypeFilter !== 'Todas' && u.type !== uniTypeFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.acronym.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q)
      );
    });
  }, [universities, uniTypeFilter, globalSearch]);

  const filteredCourses = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return courses.filter((c) => {
      if (courseUniFilter !== 'all' && c.universityId !== courseUniFilter) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    });
  }, [courses, courseUniFilter, globalSearch]);

  const libCategories = useMemo(() => {
    const set = new Set<string>(['Todas']);
    documents.forEach((d) => set.add(d.category));
    return Array.from(set);
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return documents.filter((d) => {
      if (libCategory !== 'Todas' && d.category !== libCategory) return false;
      if (libUni !== 'all' && d.universityAcronym !== libUni) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.subjectName.toLowerCase().includes(q) ||
        d.universityAcronym.toLowerCase().includes(q) ||
        d.courseName.toLowerCase().includes(q)
      );
    });
  }, [documents, libCategory, libUni, globalSearch]);

  const startExam = (exam: ApiMockExam) => {
    if (!signedIn) {
      showToast('Inicie sessão para resolver e guardar a sua classificação.');
      onOpenAuth('login');
      return;
    }
    setActiveExam(exam);
    setExamAnswers({});
    setExamReview(null);
    setSecondsLeft(exam.durationMinutes * 60);
  };

  const handleSubmitExam = async () => {
    if (!activeExam || submittingExam) return;
    setSubmittingExam(true);
    try {
      const timeSpent = Math.max(0, activeExam.durationMinutes * 60 - secondsLeft);
      const res = await authFetch(`/api/mock-exams/${encodeURIComponent(activeExam.id)}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answers: examAnswers,
          timeSpentSeconds: timeSpent,
        }),
      });
      if (!res.ok) {
        showToast('Erro ao submeter simulado.');
        return;
      }
      const data = (await res.json()) as { result: MockResult; review: ReviewItem[] };
      setExamReview(data);
      setExams((prev) =>
        prev.map((e) => (e.id === activeExam.id ? { ...e, attempts: e.attempts + 1 } : e))
      );
      showToast(`Corrigido! Classificação: ${data.result.scoreOutOf20.toFixed(1)}/20.`);
      void refreshUserData();
    } catch {
      showToast('Não foi possível corrigir o simulado.');
    } finally {
      setSubmittingExam(false);
    }
  };

  const handleRecordHistory = (doc: AcademicDocument, pageNumber: number, progress: number) => {
    if (!signedIn) return;
    void authFetch('/api/me/history', {
      method: 'POST',
      body: JSON.stringify({
        documentSlug: doc.id,
        documentTitle: doc.title,
        subjectName: doc.subjectName,
        universityAcronym: doc.universityAcronym,
        lastPage: pageNumber,
        progressPercent: progress,
      }),
    }).then(() => {
      void refreshUserData();
    });
  };

  const handleDownloadRecorded = (doc: AcademicDocument) => {
    showToast(`PDF descarregado: ${doc.shortTitle}.pdf`);
    if (!signedIn) return;
    void authFetch(`/api/documents/${encodeURIComponent(doc.id)}/download`, {
      method: 'POST',
    }).then(async (res) => {
      if (res.ok) {
        const d = (await res.json()) as { downloads?: number };
        if (typeof d.downloads === 'number') {
          setDocuments((prev) =>
            prev.map((item) => (item.id === doc.id ? { ...item, downloads: d.downloads! } : item))
          );
        }
        void refreshUserData();
      }
    });
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signedIn) {
      onOpenAuth('login');
      return;
    }
    if (!noteTitle.trim()) return;
    const res = await authFetch('/api/me/notes', {
      method: 'POST',
      body: JSON.stringify({
        title: noteTitle.trim(),
        subjectName: noteSubject.trim() || 'Geral',
        content: noteContent,
      }),
    });
    if (res.ok) {
      setNoteTitle('');
      setNoteContent('');
      showToast('Nota guardada na base de dados.');
      void refreshUserData();
    } else {
      showToast('Não foi possível guardar a nota.');
    }
  };

  const handleDeleteNote = async (id: string) => {
    const res = await authFetch(`/api/me/notes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Nota eliminada.');
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signedIn) {
      onOpenAuth('login');
      return;
    }
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    const res = await authFetch('/api/posts', {
      method: 'POST',
      body: JSON.stringify({
        title: newPostTitle.trim(),
        content: newPostContent.trim(),
        topic: newPostTopic,
        subjectName: newPostSubject.trim() || 'Geral',
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { post?: CommunityPost };
      if (data.post) setPosts((prev) => [data.post!, ...prev]);
      setNewPostTitle('');
      setNewPostContent('');
      showToast('Publicação criada com sucesso.');
    } else {
      showToast('Erro ao publicar.');
    }
  };

  const handleUpvotePost = async (postId: string) => {
    if (!signedIn) {
      onOpenAuth('login');
      return;
    }
    const res = await authFetch(`/api/posts/${encodeURIComponent(postId)}/upvote`, {
      method: 'POST',
    });
    if (res.ok) {
      const data = (await res.json()) as { upvotes: number };
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, upvotes: data.upvotes } : p))
      );
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!signedIn) {
      onOpenAuth('login');
      return;
    }
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    const res = await authFetch(`/api/posts/${encodeURIComponent(postId)}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content: text }),
    });
    if (res.ok) {
      const data = (await res.json()) as { comments: CommunityPost['comments'] };
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comments: data.comments } : p))
      );
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      showToast('Comentário adicionado.');
    }
  };

  const handleMarkNotificationRead = async (n: AppNotification) => {
    if (!n.personal || !signedIn) return;
    const res = await authFetch(`/api/me/notifications/${encodeURIComponent(n.id)}/read`, {
      method: 'PATCH',
    });
    if (res.ok) {
      setNotifications((prev) =>
        prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
      );
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signedIn) {
      onOpenAuth('login');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await authFetch('/api/me', {
        method: 'PUT',
        body: JSON.stringify({
          name: editName.trim(),
          bio: editBio.trim(),
          track: editTrack,
          yearLabel: editYear,
          universitySlug: editUniSlug,
          courseSlug: editCourseSlug,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: SyncedUserProfile };
        onUserUpdated(data.user);
        showToast('Perfil guardado com sucesso.');
      } else {
        showToast('Não foi possível actualizar o perfil.');
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const selectedUniversity = universities.find((u) => u.id === selectedUniId) ?? null;
  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const favoriteDocs = documents.filter((d) => favoriteIds.includes(d.id));

  return (
    <div className="max-w-[1440px] mx-auto flex min-h-[calc(100vh-112px)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A26] p-3 gap-1">
        {NAV_ITEMS.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setView(item.id);
                setSelectedUniId(null);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EFF6FC] dark:bg-[#142840] text-[#0E4D8B] dark:text-[#7AB8F5]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'notifications' && unreadCount > 0 && (
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#0E4D8B] text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
        <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onOpenEditor}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            Abrir Estúdio Gráfico
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 space-y-6">
        {/* Global search bar for catalog views */}
        {(view === 'universities' || view === 'courses' || view === 'library') && (
          <div className="relative max-w-xl">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Pesquisar universidades, cursos, disciplinas ou provas..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B]"
            />
          </div>
        )}

        {/* Mobile quick nav strip */}
        <nav className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                view === item.id
                  ? 'bg-[#0E4D8B] text-white'
                  : 'bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* ================= DASHBOARD ================= */}
        {view === 'dashboard' && (
          <div className="space-y-6">
            <section className="rounded-2xl bg-[#0E4D8B] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                  {dbUser?.track === 'universitario' ? 'Percurso Universitário' : 'Preparação Pré-Universitária e Universitária'}
                </p>
                <h1 className="text-2xl sm:text-3xl font-display font-bold leading-tight">
                  {dbUser ? `Bem-vindo, ${dbUser.name.split(' ')[0]}` : 'Plataforma Académica de Angola'}
                </h1>
                <p className="text-sm text-blue-100 leading-relaxed">
                  Consulte universidades angolanas, leia provas resolvidas em PDF, faça simulados com correcção automática na escala de 0 a 20 e acompanhe o seu progresso real.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setView('mock-exams')}
                  className="px-4 py-2.5 rounded-xl bg-white text-[#0E4D8B] text-xs font-semibold hover:bg-blue-50 cursor-pointer"
                >
                  Resolver simulado
                </button>
                <button
                  type="button"
                  onClick={() => setView('library')}
                  className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-semibold hover:bg-white/25 cursor-pointer"
                >
                  Explorar biblioteca
                </button>
              </div>
            </section>

            {/* Real metrics */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard label="Universidades" value={String(universities.length)} sub="Activas no catálogo" />
              <MetricCard label="Documentos PDF" value={String(documents.length)} sub="Prontos para leitura" />
              <MetricCard
                label="Média nos simulados"
                value={stats && stats.totalExams > 0 ? `${stats.avgScore.toFixed(1)}/20` : '—'}
                sub={stats && stats.totalExams > 0 ? `${stats.totalExams} provas realizadas` : signedIn ? 'Faça o primeiro simulado' : 'Inicie sessão'}
              />
              <MetricCard
                label="Favoritos guardados"
                value={signedIn ? String(favoriteIds.length) : '0'}
                sub={signedIn ? `${history.length} lidos recentemente` : 'Inicie sessão'}
              />
            </section>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Recommended mock exams */}
              <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                    Simulados disponíveis
                  </h2>
                  <button
                    type="button"
                    onClick={() => setView('mock-exams')}
                    className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
                  >
                    Ver todos
                  </button>
                </div>
                <div className="space-y-2.5">
                  {exams.slice(0, 3).map((exam) => (
                    <div
                      key={exam.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {exam.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {exam.universityAcronym} · {exam.questionsCount} questões · {exam.durationMinutes} min
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setView('mock-exams');
                          startExam(exam);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-[11px] font-medium shrink-0 cursor-pointer"
                      >
                        Iniciar
                      </button>
                    </div>
                  ))}
                  {!examsLoading && exams.length === 0 && (
                    <p className="text-xs text-slate-500 py-4">Nenhum simulado disponível.</p>
                  )}
                </div>
              </div>

              {/* Recent documents */}
              <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                    Materiais recentes
                  </h2>
                  <button
                    type="button"
                    onClick={() => setView('library')}
                    className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
                  >
                    Ver biblioteca
                  </button>
                </div>
                <div className="space-y-2.5">
                  {documents.slice(0, 4).map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setReaderDoc(doc)}
                      className="w-full text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B]/50 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {doc.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {doc.universityAcronym} · {doc.category} · {doc.downloads} downloads
                        </p>
                      </div>
                      <ChevronRight size={15} className="text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= UNIVERSITIES ================= */}
        {view === 'universities' && (
          <div className="space-y-5">
            {selectedUniversity ? (
              <div className="space-y-5">
                <button
                  type="button"
                  onClick={() => setSelectedUniId(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Voltar às universidades</span>
                </button>
                <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                      {selectedUniversity.acronym} — {selectedUniversity.name}
                    </h1>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {selectedUniversity.type} · {selectedUniversity.city} · Fundada em {selectedUniversity.founded}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {selectedUniversity.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                    <h2 className="text-sm font-display font-bold">Faculdades</h2>
                    {faculties
                      .filter((f) => f.universityId === selectedUniversity.id)
                      .map((f) => (
                        <div key={f.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                          <p className="text-xs font-semibold">{f.name} ({f.acronym})</p>
                          <p className="text-[11px] text-slate-500">{f.dean}</p>
                        </div>
                      ))}
                  </div>
                  <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                    <h2 className="text-sm font-display font-bold">Cursos</h2>
                    {courses
                      .filter((c) => c.universityId === selectedUniversity.id)
                      .map((c) => (
                        <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                          <p className="text-xs font-semibold">{c.name}</p>
                          <p className="text-[11px] text-slate-500">{c.degree} · {c.durationYears} anos</p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-xl font-display font-bold">Universidades de Angola</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Dados carregados directamente do catálogo PostgreSQL.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {(['Todas', 'Pública', 'Privada'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setUniTypeFilter(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          uniTypeFilter === t
                            ? 'bg-[#0E4D8B] text-white'
                            : 'bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredUniversities.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setSelectedUniId(u.id)}
                      className="text-left rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B]/50 p-5 space-y-3 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-display font-bold text-[#0E4D8B] dark:text-[#7AB8F5]">
                          {u.acronym}
                        </span>
                        <span className="text-[11px] text-slate-500">{u.type} · {u.city}</span>
                      </div>
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {u.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {u.description}
                      </p>
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                        <span>{u.facultiesCount} faculdades</span>
                        <span>{u.coursesCount} cursos</span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ================= COURSES & SUBJECTS ================= */}
        {view === 'courses' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-display font-bold">Cursos e Disciplinas</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Filtre por instituição para explorar planos curriculares e ementas.
                </p>
              </div>
              <select
                value={courseUniFilter}
                onChange={(e) => setCourseUniFilter(e.target.value)}
                className="h-9 px-3 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="all">Todas as universidades</option>
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.acronym} — {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredCourses.map((c) => {
                const courseSubjects = subjects.filter((s) => s.courseId === c.id);
                return (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                          {c.name}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {c.degree} · {c.durationYears} anos
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-[#0E4D8B] dark:text-[#7AB8F5]">
                        {c.universityId.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{c.description}</p>
                    {courseSubjects.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <p className="text-[11px] font-semibold text-slate-500">Disciplinas em destaque</p>
                        {courseSubjects.map((s) => (
                          <div key={s.id} className="text-xs bg-slate-50 dark:bg-slate-900 rounded-lg p-2.5">
                            <div className="flex justify-between font-medium">
                              <span>{s.name}</span>
                              <span className="font-mono text-[11px] text-slate-500">{s.code}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-1">
                              {s.syllabus.join(' · ')}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= LIBRARY ================= */}
        {view === 'library' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-display font-bold">Biblioteca Digital e Provas Anteriores</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Abra o leitor integrado ou descarregue qualquer material em formato PDF.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={libCategory}
                  onChange={(e) => setLibCategory(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs"
                >
                  {libCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={libUni}
                  onChange={(e) => setLibUni(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option value="all">Todas as universidades</option>
                  {universities.map((u) => (
                    <option key={u.id} value={u.acronym}>
                      {u.acronym}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredDocuments.length === 0 ? (
              <EmptyState text="Nenhum documento corresponde aos filtros seleccionados." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredDocuments.map((doc) => {
                  const isFav = favoriteIds.includes(doc.id);
                  return (
                    <div
                      key={doc.id}
                      className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#7AB8F5]">
                          {doc.universityAcronym} · {doc.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(doc.id)}
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            isFav ? 'text-amber-500' : 'text-slate-400 hover:text-slate-600'
                          }`}
                          aria-label="Guardar nos favoritos"
                        >
                          <Bookmark size={15} fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white leading-snug">
                        {doc.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 flex-1">
                        {doc.description}
                      </p>
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span>{doc.year} · {doc.fileSize} · {doc.downloads} downloads</span>
                        <button
                          type="button"
                          onClick={() => setReaderDoc(doc)}
                          className="px-3 py-1.5 rounded-lg bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white font-medium cursor-pointer"
                        >
                          Ler PDF
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= MOCK EXAMS ================= */}
        {view === 'mock-exams' && (
          <div className="space-y-5">
            {activeExam ? (
              <div className="max-w-3xl mx-auto space-y-5">
                <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-lg font-display font-bold">{activeExam.title}</h1>
                    <p className="text-xs text-slate-500">
                      {activeExam.universityAcronym} · {activeExam.questionsCount} questões · Correcção no servidor
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {!examReview && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                        <Clock size={14} />
                        {formatTimer(secondsLeft)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveExam(null);
                        setExamReview(null);
                      }}
                      className="text-xs text-slate-500 hover:underline cursor-pointer"
                    >
                      Sair
                    </button>
                  </div>
                </div>

                {examReview ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-[#0E4D8B] text-white p-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <Award size={36} className="text-amber-300" />
                        <div>
                          <p className="text-xs text-blue-200">Classificação final guardada no PostgreSQL</p>
                          <p className="text-3xl font-display font-bold">
                            {examReview.result.scoreOutOf20.toFixed(1)} / 20
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-medium">
                        {examReview.result.correctCount} de {examReview.result.totalQuestions} correctas
                      </p>
                    </div>

                    {examReview.review.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold">
                            {idx + 1}. {q.question}
                          </p>
                          {q.isCorrect ? (
                            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                          ) : (
                            <XCircle size={18} className="text-red-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          A sua resposta: <strong className="text-slate-800 dark:text-slate-200">{q.selectedIndex >= 0 ? q.options[q.selectedIndex] : 'Sem resposta'}</strong> · Correcta: <strong className="text-emerald-700 dark:text-emerald-400">{q.options[q.correctIndex]}</strong>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 rounded-xl p-3">
                          {q.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeExam.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                      >
                        <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#7AB8F5]">
                          Questão {idx + 1} · {q.topic}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((opt, oIdx) => {
                            const selected = examAnswers[q.id] === oIdx;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => setExamAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#EFF6FC] dark:bg-[#142840] border-[#0E4D8B] text-[#0E4D8B] dark:text-[#7AB8F5]'
                                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      disabled={submittingExam}
                      onClick={handleSubmitExam}
                      className="w-full h-11 rounded-xl bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {submittingExam ? 'A corrigir no servidor...' : 'Submeter e corrigir simulado'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h1 className="text-xl font-display font-bold">Simulados e Exercícios Interactivos</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Correcção automática feita no servidor na escala nacional de 0 a 20 valores.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {exams.map((exam) => (
                    <div
                      key={exam.id}
                      className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-semibold text-[#0E4D8B] dark:text-[#7AB8F5]">
                          {exam.universityAcronym} · {exam.subjectName}
                        </span>
                        <span>{exam.difficulty}</span>
                      </div>
                      <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                        {exam.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {exam.questionsCount} questões · {exam.durationMinutes} min · {exam.attempts} tentativas registadas
                      </p>
                      <button
                        type="button"
                        onClick={() => startExam(exam)}
                        className="px-4 py-2 rounded-xl bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-xs font-semibold cursor-pointer"
                      >
                        Iniciar simulado
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= RESULTS & STATS ================= */}
        {view === 'results' && (
          <div className="space-y-5">
            <h1 className="text-xl font-display font-bold">Resultados e Evolução Académica</h1>
            {!signedIn ? (
              <AuthPrompt onOpenAuth={() => onOpenAuth('login')} text="Inicie sessão para consultar as suas classificações e estatísticas guardadas no PostgreSQL." />
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricCard label="Provas realizadas" value={String(stats?.totalExams ?? 0)} sub="Guardadas na conta" />
                  <MetricCard label="Média geral" value={stats && stats.totalExams > 0 ? `${stats.avgScore.toFixed(1)}/20` : '—'} sub="Escala nacional" />
                  <MetricCard label="Melhor nota" value={stats && stats.totalExams > 0 ? `${stats.bestScore.toFixed(1)}/20` : '—'} sub="Máximo atingido" />
                  <MetricCard label="Taxa de aprovação" value={stats && stats.totalExams > 0 ? `${stats.passRate}%` : '—'} sub="Notas ≥ 10 valores" />
                </div>

                {results.length === 0 ? (
                  <EmptyState text="Ainda não resolveu nenhum simulado. Aceda ao separador Simulados para começar." />
                ) : (
                  <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                    <h2 className="text-sm font-display font-bold">Histórico de resultados</h2>
                    <div className="space-y-3">
                      {results.map((r) => {
                        const pct = Math.max(5, Math.min(100, (r.scoreOutOf20 / 20) * 100));
                        return (
                          <div key={r.id} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs gap-2">
                              <span className="font-semibold truncate">{r.examTitle}</span>
                              <span className="font-mono font-bold shrink-0">
                                {r.scoreOutOf20.toFixed(1)}/20 ({r.correctCount}/{r.totalQuestions})
                              </span>
                            </div>
                            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${r.scoreOutOf20 >= 10 ? 'bg-emerald-600' : 'bg-amber-500'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ================= FAVORITES / HISTORY / DOWNLOADS ================= */}
        {view === 'saved' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-xl font-display font-bold">Favoritos, Histórico e Downloads</h1>
              <div className="flex gap-1.5">
                {[
                  { id: 'favorites' as const, label: `Favoritos (${favoriteDocs.length})`, icon: <Bookmark size={13} /> },
                  { id: 'history' as const, label: `Histórico (${history.length})`, icon: <History size={13} /> },
                  { id: 'downloads' as const, label: `Downloads (${downloads.length})`, icon: <Download size={13} /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSavedTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      savedTab === tab.id
                        ? 'bg-[#0E4D8B] text-white'
                        : 'bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {!signedIn ? (
              <AuthPrompt onOpenAuth={() => onOpenAuth('login')} text="Inicie sessão para aceder aos seus favoritos, histórico de leitura e downloads sincronizados." />
            ) : savedTab === 'favorites' ? (
              favoriteDocs.length === 0 ? (
                <EmptyState text="Ainda não guardou nenhum material nos favoritos." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {favoriteDocs.map((doc) => (
                    <div key={doc.id} className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{doc.title}</p>
                        <p className="text-xs text-slate-500">{doc.universityAcronym} · {doc.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReaderDoc(doc)}
                        className="px-3 py-1.5 rounded-lg bg-[#0E4D8B] text-white text-xs font-medium shrink-0 cursor-pointer"
                      >
                        Abrir
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : savedTab === 'history' ? (
              history.length === 0 ? (
                <EmptyState text="Ainda não abriu nenhum documento na biblioteca." />
              ) : (
                <div className="space-y-2.5">
                  {history.map((h) => (
                    <div key={h.id} className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{h.documentTitle}</p>
                        <p className="text-xs text-slate-500">{h.universityAcronym} · Página {h.lastPage} · {h.progressPercent}% lido</p>
                      </div>
                      <FileText size={16} className="text-slate-400 shrink-0" />
                    </div>
                  ))}
                </div>
              )
            ) : downloads.length === 0 ? (
              <EmptyState text="Ainda não descarregou nenhum PDF." />
            ) : (
              <div className="space-y-2.5">
                {downloads.map((d) => (
                  <div key={d.id} className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{d.documentTitle}</p>
                      <p className="text-xs text-slate-500">{d.fileSize}</p>
                    </div>
                    <Download size={16} className="text-slate-400 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= NOTES ================= */}
        {view === 'notes' && (
          <div className="space-y-5">
            <h1 className="text-xl font-display font-bold">Notas Pessoais</h1>
            {!signedIn ? (
              <AuthPrompt onOpenAuth={() => onOpenAuth('login')} text="Inicie sessão para criar e guardar resumos pessoais no PostgreSQL." />
            ) : (
              <>
                <form onSubmit={handleCreateNote} className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="Título da nota"
                      className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                    />
                    <input
                      type="text"
                      value={noteSubject}
                      onChange={(e) => setNoteSubject(e.target.value)}
                      placeholder="Disciplina"
                      className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Escreva os seus apontamentos ou fórmulas..."
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#0E4D8B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Guardar nota</span>
                  </button>
                </form>

                {notes.length === 0 ? (
                  <EmptyState text="Ainda não criou nenhuma nota pessoal." />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {notes.map((n) => (
                      <div key={n.id} className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h2 className="text-sm font-bold">{n.title}</h2>
                            <p className="text-[11px] text-[#0E4D8B] dark:text-[#7AB8F5]">{n.subjectName}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(n.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="Eliminar nota"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
                          {n.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ================= COMMUNITY ================= */}
        {view === 'community' && (
          <div className="space-y-5 max-w-3xl">
            <h1 className="text-xl font-display font-bold">Comunidade Académica</h1>

            <form onSubmit={handleCreatePost} className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="Título da dúvida ou partilha"
                  className="sm:col-span-2 h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <select
                  value={newPostTopic}
                  onChange={(e) => setNewPostTopic(e.target.value as typeof newPostTopic)}
                  className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option value="Dúvida">Dúvida</option>
                  <option value="Resolução">Resolução</option>
                  <option value="Dica de Estudo">Dica de Estudo</option>
                  <option value="Recurso">Recurso</option>
                </select>
              </div>
              <input
                type="text"
                value={newPostSubject}
                onChange={(e) => setNewPostSubject(e.target.value)}
                placeholder="Disciplina"
                className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              />
              <textarea
                rows={3}
                required
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Partilhe uma questão, explicação ou dica de preparação..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0E4D8B] text-white text-xs font-semibold cursor-pointer"
              >
                {signedIn ? 'Publicar' : 'Iniciar sessão para publicar'}
              </button>
            </form>

            <div className="space-y-4">
              {posts.map((p) => (
                <article key={p.id} className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {p.authorName} · <span className="text-slate-500 font-normal">{p.authorUniversity}</span>
                    </span>
                    <span className="text-[#0E4D8B] dark:text-[#7AB8F5]">{p.topic}</span>
                  </div>
                  <h2 className="text-base font-display font-bold">{p.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{p.content}</p>
                  <div className="flex items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleUpvotePost(p.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0E4D8B] cursor-pointer"
                    >
                      <ThumbsUp size={14} />
                      <span>{p.upvotes} úteis</span>
                    </button>
                    <span className="text-xs text-slate-500">
                      {p.comments.length} comentários
                    </span>
                  </div>
                  {p.comments.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {p.comments.map((c) => (
                        <div key={c.id} className="text-xs bg-slate-50 dark:bg-slate-900 rounded-xl p-3">
                          <span className="font-semibold">{c.authorName}</span>{' '}
                          <span className="text-slate-400">({c.authorUniversity})</span>
                          <p className="mt-1 text-slate-600 dark:text-slate-300">{c.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={commentDrafts[p.id] || ''}
                      onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      placeholder="Escreva um comentário..."
                      className="flex-1 h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddComment(p.id)}
                      className="px-3 h-9 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Send size={13} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ================= NOTIFICATIONS ================= */}
        {view === 'notifications' && (
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-xl font-display font-bold">Notificações</h1>
            {notifications.length === 0 ? (
              <EmptyState text="Sem notificações neste momento." />
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    void handleMarkNotificationRead(n);
                    if (n.targetView && NAV_ITEMS.some((i) => i.id === n.targetView)) {
                      setView(n.targetView as PlatformView);
                    }
                  }}
                  className={`rounded-2xl border p-4 cursor-pointer transition-colors ${
                    n.isRead
                      ? 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
                      : 'bg-[#EFF6FC] dark:bg-[#142840] border-[#0E4D8B]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</span>
                    <span className="text-[11px] text-slate-500">{n.category}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= PROFILE ================= */}
        {view === 'profile' && (
          <div className="space-y-5 max-w-2xl">
            <h1 className="text-xl font-display font-bold">Perfil e Configurações da Conta</h1>
            {!signedIn ? (
              <AuthPrompt onOpenAuth={() => onOpenAuth('login')} text="Inicie sessão ou crie uma conta para gerir o seu percurso académico." />
            ) : (
              <form onSubmit={handleSaveProfile} className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Nome</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Percurso</label>
                    <select
                      value={editTrack}
                      onChange={(e) => setEditTrack(e.target.value as 'pre-universitario' | 'universitario')}
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                    >
                      <option value="pre-universitario">Pré-Universitário</option>
                      <option value="universitario">Universitário</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Universidade</label>
                    <select
                      value={editUniSlug}
                      onChange={(e) => setEditUniSlug(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                    >
                      {universities.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.acronym} — {u.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Ano lectivo</label>
                    <input
                      type="text"
                      value={editYear}
                      onChange={(e) => setEditYear(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Biografia académica</label>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2.5 rounded-xl bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingProfile ? 'A guardar...' : 'Guardar alterações'}
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      <DocumentReaderModal
        doc={readerDoc}
        isFavorite={readerDoc ? favoriteIds.includes(readerDoc.id) : false}
        onClose={() => setReaderDoc(null)}
        onToggleFavorite={onToggleFavorite}
        onRecordHistory={handleRecordHistory}
        onDownloadRecorded={handleDownloadRecorded}
      />
    </div>
  );
}

function MetricCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-1">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
        {value}
      </p>
      <p className="text-[11px] text-slate-400">{sub}</p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-xs text-slate-500 dark:text-slate-400">
      {text}
    </div>
  );
}

function AuthPrompt({ text, onOpenAuth }: { text: string; onOpenAuth: () => void }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-300">{text}</p>
      <button
        type="button"
        onClick={onOpenAuth}
        className="px-4 py-2 rounded-xl bg-[#0E4D8B] text-white text-xs font-semibold cursor-pointer"
      >
        Entrar ou criar conta
      </button>
    </div>
  );
}
