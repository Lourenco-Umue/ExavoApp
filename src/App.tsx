import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { Loader2, LogIn, LogOut, Moon, Shield, Sun, UserCircle2 } from 'lucide-react';
import {
  AcademicDocument,
  AdminReport,
  AdminScreenId,
  AdminStudent,
  CommunityPost,
  Course,
  Faculty,
  Subject,
  University,
} from './data/types';
import {
  INITIAL_ADMIN_COLLABORATORS,
  INITIAL_ADMIN_REPORTS,
  INITIAL_ADMIN_STUDENTS,
  INITIAL_MOCK_EXAMS,
} from './data/mockData';
import { AdminPanel } from './components/admin/AdminPanel';
import { StudioHub } from './components/studio-editor/StudioHub';
import {
  AcademicPlatform,
  type PlatformView,
  type SyncedUserProfile,
} from './components/app/AcademicPlatform';
import { AuthModal } from './components/app/AuthModal';
import { EditorRole } from './data/editorTypes';
import { auth, authFetch, logOut } from './lib/firebase';

type TopNavSection = 'inicio' | 'explorar' | 'biblioteca' | 'estudio' | 'perfil' | 'admin';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  professor: 'Professor',
  student: 'Estudante',
};

export default function App() {
  const [section, setSection] = useState<TopNavSection>('inicio');
  const [platformView, setPlatformView] = useState<PlatformView>('dashboard');
  const [editorRole, setEditorRole] = useState<EditorRole>('estudante');
  const [isDark, setIsDark] = useState(false);
  const [brandName, setBrandName] = useState('EXAVO');
  const [toast, setToast] = useState<string | null>(null);
  const [adminScreen, setAdminScreen] = useState<AdminScreenId>('admin-dashboard');

  // Auth modal & session state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [dbUser, setDbUser] = useState<SyncedUserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Real PostgreSQL-backed catalog state
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [universities, setUniversities] = useState<University[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [documents, setDocuments] = useState<AcademicDocument[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  // Admin state
  const [adminStudents, setAdminStudents] = useState<AdminStudent[]>(INITIAL_ADMIN_STUDENTS);
  const [adminReports, setAdminReports] = useState<AdminReport[]>(INITIAL_ADMIN_REPORTS);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Load real academic catalog from PostgreSQL API
  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const [uniRes, facRes, crsRes, subRes, docRes, postRes] = await Promise.all([
          fetch('/api/universities'),
          fetch('/api/faculties'),
          fetch('/api/courses'),
          fetch('/api/subjects'),
          fetch('/api/documents?limit=100'),
          fetch('/api/posts'),
        ]);
        if (!active) return;
        if (!uniRes.ok || !docRes.ok) {
          throw new Error('Falha ao carregar o catálogo académico.');
        }

        const uniData = (await uniRes.json()) as { universities?: University[] };
        const facData = facRes.ok ? ((await facRes.json()) as { faculties?: Faculty[] }) : {};
        const crsData = crsRes.ok ? ((await crsRes.json()) as { courses?: Course[] }) : {};
        const subData = subRes.ok ? ((await subRes.json()) as { subjects?: Subject[] }) : {};
        const docData = (await docRes.json()) as { documents?: AcademicDocument[] };
        const postData = postRes.ok ? ((await postRes.json()) as { posts?: CommunityPost[] }) : {};

        setUniversities(uniData.universities ?? []);
        setFaculties(facData.faculties ?? []);
        setCourses(crsData.courses ?? []);
        setSubjects(subData.subjects ?? []);
        setDocuments(docData.documents ?? []);
        setPosts(postData.posts ?? []);
      } catch {
        if (active) setCatalogError('Não foi possível ligar à API académica neste momento.');
      } finally {
        if (active) setCatalogLoading(false);
      }
    };
    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to real Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setDbUser(null);
        setFavoriteIds([]);
        setEditorRole('estudante');
        return;
      }
      try {
        const [meRes, favRes] = await Promise.all([
          authFetch('/api/me'),
          authFetch('/api/me/favorites'),
        ]);
        if (meRes.ok) {
          const { user: synced } = (await meRes.json()) as { user: SyncedUserProfile };
          setDbUser(synced);
          setEditorRole(synced.role === 'admin' || synced.role === 'professor' ? 'professor' : 'estudante');
        }
        if (favRes.ok) {
          const data = (await favRes.json()) as { favoriteIds?: string[] };
          setFavoriteIds(Array.isArray(data.favoriteIds) ? data.favoriteIds : []);
        }
      } catch {
        // Quiet fallback until user triggers an authenticated action
      }
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __exavoToast?: number }).__exavoToast);
    (window as unknown as { __exavoToast?: number }).__exavoToast = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await logOut();
      showToast('Sessão terminada.');
    } catch {
      showToast('Erro ao terminar sessão.');
    } finally {
      setAuthLoading(false);
    }
  };

  const navigatePrimary = (target: TopNavSection) => {
    setSection(target);
    if (target === 'inicio') setPlatformView('dashboard');
    else if (target === 'explorar') setPlatformView('universities');
    else if (target === 'biblioteca') setPlatformView('library');
    else if (target === 'perfil') setPlatformView('profile');
  };

  const handlePlatformViewChange = (next: PlatformView) => {
    setPlatformView(next);
    if (next === 'dashboard') setSection('inicio');
    else if (next === 'universities' || next === 'courses') setSection('explorar');
    else if (next === 'library') setSection('biblioteca');
    else if (next === 'profile') setSection('perfil');
  };

  const toggleFavorite = (id: string) => {
    if (!firebaseUser) {
      showToast('Inicie sessão para guardar favoritos.');
      openAuth('login');
      return;
    }
    const exists = favoriteIds.includes(id);
    setFavoriteIds((prev) => (exists ? prev.filter((item) => item !== id) : [...prev, id]));
    void authFetch(`/api/me/favorites/${encodeURIComponent(id)}`, {
      method: exists ? 'DELETE' : 'POST',
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        showToast(exists ? 'Removido dos favoritos.' : 'Guardado nos favoritos.');
      })
      .catch(() => {
        setFavoriteIds((prev) => (exists ? [...prev, id] : prev.filter((item) => item !== id)));
        showToast('Erro ao actualizar favorito.');
      });
  };

  const handlePublishDocument = (doc: AcademicDocument) => {
    if (!firebaseUser) {
      showToast('Inicie sessão para publicar materiais na biblioteca.');
      openAuth('login');
      return;
    }
    void authFetch('/api/documents', {
      method: 'POST',
      body: JSON.stringify({
        title: doc.title,
        category: doc.category,
        universityAcronym: doc.universityAcronym,
        facultyName: doc.facultyName,
        courseName: doc.courseName,
        subjectName: doc.subjectName,
        year: doc.year,
        semester: doc.semester,
        pages: doc.pages,
        fileSize: doc.fileSize,
        description: doc.description,
        pdfPages: doc.pdfPages,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          showToast('Não foi possível publicar o documento.');
          return;
        }
        const created = (await res.json()) as { id: string; status: AcademicDocument['status'] };
        setDocuments((prev) => [{ ...doc, id: created.id, status: created.status }, ...prev]);
        showToast(
          created.status === 'Aprovado'
            ? 'Material publicado e aprovado na biblioteca.'
            : 'Material submetido para revisão.'
        );
      })
      .catch(() => showToast('Erro de ligação ao publicar material.'));
  };

  const handleUpdateDocumentStatus = (docId: string, status: AcademicDocument['status']) => {
    if (!firebaseUser) {
      showToast('Inicie sessão como professor ou administrador.');
      openAuth('login');
      return;
    }
    void authFetch(`/api/documents/${encodeURIComponent(docId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
      .then((res) => {
        if (res.status === 403) {
          showToast('Sem permissão para alterar o estado.');
          return;
        }
        if (res.ok) showToast(`Estado actualizado: ${status}`);
      })
      .catch(() => showToast('Erro ao comunicar com o servidor.'));
  };

  const handleCreateUniversity = async (payload: {
    acronym: string;
    name: string;
    city: string;
    type: 'Pública' | 'Privada';
    description?: string;
  }): Promise<University | null> => {
    if (!firebaseUser) {
      openAuth('login');
      return null;
    }
    try {
      const res = await authFetch('/api/universities', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.status === 403) {
        showToast('Apenas administradores podem registar novas universidades.');
        return null;
      }
      if (!res.ok) return null;
      const data = (await res.json()) as { university: University };
      showToast('Universidade guardada com sucesso.');
      return data.university;
    } catch {
      return null;
    }
  };

  const primaryNav: { id: TopNavSection; label: string }[] = [
    { id: 'inicio', label: 'Início' },
    { id: 'explorar', label: 'Explorar' },
    { id: 'biblioteca', label: 'Biblioteca' },
    { id: 'estudio', label: 'Estúdio' },
    { id: 'perfil', label: 'Perfil' },
  ];

  const roleLabel = dbUser?.role ? ROLE_LABELS[dbUser.role] ?? 'Estudante' : 'Estudante';
  const showPlatform = section !== 'estudio' && section !== 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FB] dark:bg-[#0B111A] text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar — 5 Primary Public Navigation Items */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#111A26]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto h-full px-4 lg:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigatePrimary('inicio')}
            className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {brandName || 'EXAVO'}
          </button>

          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {primaryNav.map((link) => {
              const active = section === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigatePrimary(link.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#0E4D8B] dark:border-[#4A90D9] text-[#0E4D8B] dark:text-[#66A6E6]'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-medium whitespace-nowrap shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
            <span>{isDark ? 'Claro' : 'Escuro'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Primary Nav Strip */}
      <nav className="md:hidden flex items-center justify-around px-2 py-2 bg-white dark:bg-[#111A26] border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        {primaryNav.map((link) => (
          <button
            key={link.id}
            type="button"
            onClick={() => navigatePrimary(link.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
              section === link.id ? 'bg-[#0E4D8B] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>

      {/* Quiet Workspace Account Strip */}
      <div className="border-b border-slate-200/75 dark:border-slate-800/75 bg-white/80 dark:bg-[#0F1722]/80">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          {firebaseUser ? (
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 min-w-0">
              {firebaseUser.photoURL ? (
                <img
                  src={firebaseUser.photoURL}
                  alt={dbUser?.name || 'Conta'}
                  className="w-5 h-5 rounded-full object-cover shrink-0"
                />
              ) : (
                <UserCircle2 size={16} className="text-[#0E4D8B] dark:text-[#66A6E6] shrink-0" />
              )}
              <span className="font-medium truncate">
                {dbUser?.name || firebaseUser.displayName || firebaseUser.email}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">{roleLabel}</span>
            </div>
          ) : (
            <p className="text-slate-500 dark:text-slate-400">
              Explore a plataforma e o Estúdio Gráfico livremente. Inicie sessão para guardar na nuvem.
            </p>
          )}

          <div className="flex items-center gap-2">
            {(dbUser?.role === 'admin' || dbUser?.role === 'professor') && (
              <button
                type="button"
                onClick={() => setSection(section === 'admin' ? 'inicio' : 'admin')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <Shield size={12} />
                <span>{section === 'admin' ? 'Sair da Admin' : 'Administração'}</span>
              </button>
            )}
            {firebaseUser ? (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer disabled:opacity-50"
              >
                <LogOut size={13} />
                <span>Terminar sessão</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('register')}
                  className="px-3 py-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  Criar conta
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white cursor-pointer"
                >
                  <LogIn size={13} />
                  <span>Entrar</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {showPlatform &&
          (catalogLoading ? (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-sm text-slate-500">
              <Loader2 size={24} className="animate-spin text-[#0E4D8B]" />
              <span>A carregar dados académicos...</span>
            </div>
          ) : catalogError ? (
            <div className="max-w-lg mx-auto my-16 p-6 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-center space-y-3">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">{catalogError}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <AcademicPlatform
              signedIn={Boolean(firebaseUser)}
              dbUser={dbUser}
              universities={universities}
              faculties={faculties}
              courses={courses}
              subjects={subjects}
              documents={documents}
              setDocuments={setDocuments}
              posts={posts}
              setPosts={setPosts}
              favoriteIds={favoriteIds}
              onToggleFavorite={toggleFavorite}
              onOpenAuth={openAuth}
              onUserUpdated={(updated) => setDbUser(updated)}
              onOpenEditor={() => setSection('estudio')}
              activeView={platformView}
              onChangeView={handlePlatformViewChange}
              showToast={showToast}
            />
          ))}

        {section === 'estudio' && (
          <StudioHub
            signedIn={Boolean(firebaseUser)}
            defaultAuthorName={dbUser?.name || firebaseUser?.displayName || 'Estudante'}
            defaultRole={editorRole}
            universities={universities}
            onOpenAuth={openAuth}
            onPublishDocument={handlePublishDocument}
            showToast={showToast}
          />
        )}

        {section === 'admin' && (
          <AdminPanel
            activeScreen={adminScreen}
            setActiveScreen={setAdminScreen}
            brandName={brandName}
            setBrandName={setBrandName}
            universities={universities}
            setUniversities={setUniversities}
            faculties={faculties}
            courses={courses}
            subjects={subjects}
            documents={documents}
            setDocuments={setDocuments}
            exams={INITIAL_MOCK_EXAMS}
            students={adminStudents}
            setStudents={setAdminStudents}
            collaborators={INITIAL_ADMIN_COLLABORATORS}
            posts={posts}
            setPosts={setPosts}
            reports={adminReports}
            setReports={setAdminReports}
            onOpenGraphicStudio={() => {
              setEditorRole('professor');
              setSection('estudio');
            }}
            onUpdateDocumentStatus={handleUpdateDocumentStatus}
            onCreateUniversity={handleCreateUniversity}
            onGoogleSignIn={() => openAuth('login')}
            showToast={showToast}
          />
        )}
      </div>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Minimal Institutional Footer */}
      {section !== 'estudio' && (
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#0F1722]/70 py-4 px-4 lg:px-6">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-display font-semibold text-slate-700 dark:text-slate-200">
              {brandName || 'EXAVO'}
            </span>
            <span>Desenvolvido e idealizado por Lourenço Umue.</span>
          </div>
        </footer>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg pointer-events-none whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
