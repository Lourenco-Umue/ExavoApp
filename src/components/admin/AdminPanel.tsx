import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Flag,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquare,
  PlaySquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AcademicDocument,
  AdminCollaborator,
  AdminReport,
  AdminScreenId,
  AdminStudent,
  CommunityPost,
  Course,
  Faculty,
  MockExam,
  Subject,
  University,
} from '../../data/types';
import { INITIAL_CATEGORIES } from '../../data/mockData';
import { FLASHCARDS_DATA, LEARNING_COURSES } from '../../data/learningData';
import { BrandMark } from '../ui/BrandMark';
import { InputField, PrimaryButton, SecondaryButton, StatisticsCard } from '../ui/ReusableKit';

interface AdminPanelProps {
  activeScreen: AdminScreenId;
  setActiveScreen: (s: AdminScreenId) => void;
  brandName: string;
  setBrandName: (name: string) => void;
  universities: University[];
  setUniversities: React.Dispatch<React.SetStateAction<University[]>>;
  faculties: Faculty[];
  courses: Course[];
  subjects: Subject[];
  documents: AcademicDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<AcademicDocument[]>>;
  exams: MockExam[];
  students: AdminStudent[];
  setStudents: React.Dispatch<React.SetStateAction<AdminStudent[]>>;
  collaborators: AdminCollaborator[];
  posts: CommunityPost[];
  setPosts: React.Dispatch<React.SetStateAction<CommunityPost[]>>;
  reports: AdminReport[];
  setReports: React.Dispatch<React.SetStateAction<AdminReport[]>>;
  onOpenGraphicStudio?: () => void;
  onUpdateDocumentStatus?: (docId: string, status: AcademicDocument['status']) => void;
  onCreateUniversity?: (uni: { acronym: string; name: string; city: string; type: 'Pública' | 'Privada'; description?: string }) => Promise<University | null>;
  onGoogleSignIn?: () => void;
  showToast: (msg: string) => void;
}

const NAV_GROUPS: {
  label: string;
  items: { id: AdminScreenId; title: string; icon: React.ReactNode }[];
}[] = [
  {
    label: 'Acesso e Visão',
    items: [
      { id: 'admin-dashboard', title: 'Dashboard geral', icon: <LayoutDashboard size={16} /> },
      { id: 'admin-login', title: 'Login administrativo', icon: <Lock size={16} /> },
    ],
  },
  {
    label: 'Estrutura Académica',
    items: [
      { id: 'admin-universities', title: 'Universidades', icon: <Building2 size={16} /> },
      { id: 'admin-faculties', title: 'Faculdades', icon: <Building2 size={16} /> },
      { id: 'admin-courses', title: 'Cursos', icon: <GraduationCap size={16} /> },
      { id: 'admin-subjects', title: 'Disciplinas', icon: <BookOpen size={16} /> },
    ],
  },
  {
    label: 'Biblioteca e Conteúdos',
    items: [
      { id: 'admin-lessons', title: 'Gestão de aulas', icon: <PlaySquare size={16} /> },
      { id: 'admin-exams', title: 'Gestão de provas', icon: <FileText size={16} /> },
      { id: 'admin-documents', title: 'Documentos', icon: <FileText size={16} /> },
      { id: 'admin-approvals', title: 'Aprovações', icon: <ClipboardCheck size={16} /> },
      { id: 'admin-pending', title: 'Submissões pendentes', icon: <Clock size={16} /> },
      { id: 'admin-contents', title: 'Gestão de conteúdos', icon: <Layers size={16} /> },
      { id: 'admin-categories', title: 'Categorias', icon: <FolderKanban size={16} /> },
    ],
  },
  {
    label: 'Avaliação e Simulados',
    items: [
      { id: 'admin-mock-exams', title: 'Gestão de simulados', icon: <ClipboardCheck size={16} /> },
      { id: 'admin-questions', title: 'Gestão de questões', icon: <HelpCircle size={16} /> },
      { id: 'admin-solutions', title: 'Gestão de resoluções', icon: <CheckCircle2 size={16} /> },
    ],
  },
  {
    label: 'Comunidade e Sistema',
    items: [
      { id: 'admin-students', title: 'Estudantes', icon: <Users size={16} /> },
      { id: 'admin-collaborators', title: 'Colaboradores', icon: <ShieldCheck size={16} /> },
      { id: 'admin-comments', title: 'Comentários', icon: <MessageSquare size={16} /> },
      { id: 'admin-reports', title: 'Denúncias', icon: <Flag size={16} /> },
      { id: 'admin-analytics', title: 'Estatísticas e relatórios', icon: <BarChart3 size={16} /> },
      { id: 'admin-settings', title: 'Configurações gerais', icon: <Settings size={16} /> },
    ],
  },
];

function StatusInline({
  state,
}: {
  state: 'Aprovado' | 'Ativo' | 'Resolvida' | 'Pendente' | 'Em revisão' | 'Em análise' | 'Aberta' | 'Rejeitado' | 'Suspenso' | 'Inativo' | 'Arquivada';
}) {
  const isOk = state === 'Aprovado' || state === 'Ativo' || state === 'Resolvida';
  const isWarn = state === 'Pendente' || state === 'Em revisão' || state === 'Em análise' || state === 'Aberta';
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
        isOk
          ? 'text-emerald-700 dark:text-emerald-400'
          : isWarn
          ? 'text-amber-700 dark:text-amber-400'
          : 'text-red-700 dark:text-red-400'
      }`}
    >
      {isOk ? (
        <CheckCircle2 size={13} />
      ) : isWarn ? (
        <AlertTriangle size={13} />
      ) : (
        <XCircle size={13} />
      )}
      <span>{state}</span>
    </span>
  );
}

export function AdminPanel({
  activeScreen,
  setActiveScreen,
  brandName,
  setBrandName,
  universities,
  setUniversities,
  faculties,
  courses,
  subjects,
  documents,
  setDocuments,
  exams,
  students,
  setStudents,
  collaborators,
  posts,
  setPosts,
  reports,
  setReports,
  onOpenGraphicStudio,
  onUpdateDocumentStatus,
  onCreateUniversity,
  onGoogleSignIn,
  showToast,
}: AdminPanelProps) {
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [newUniName, setNewUniName] = useState('');
  const [newUniAcronym, setNewUniAcronym] = useState('');
  const [newUniCity, setNewUniCity] = useState('Luanda');
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [newCategoryName, setNewCategoryName] = useState('');

  const pendingDocs = documents.filter(
    (d) => d.status === 'Pendente' || d.status === 'Em revisão'
  );

  // Screen 1: Login administrativo
  if (activeScreen === 'admin-login') {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-7 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <BrandMark size={30} primaryColor="#0E4D8B" accentColor="#D97706" />
              <span className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {brandName}
              </span>
            </div>
            <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Painel administrativo
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Acesso demonstrativo para curadores, moderadores e equipa editorial.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast('Sessão administrativa iniciada (demo).');
              setActiveScreen('admin-dashboard');
            }}
            className="space-y-4"
          >
            <InputField
              label="Email institucional"
              type="email"
              defaultValue="admin@exavo.demo.ao"
              required
            />
            <InputField
              label="Palavra-passe"
              type="password"
              defaultValue="••••••••••"
              required
            />
            <PrimaryButton type="submit" fullWidth size="lg">
              Entrar no painel
            </PrimaryButton>
            {onGoogleSignIn && (
              <SecondaryButton
                type="button"
                fullWidth
                onClick={onGoogleSignIn}
              >
                Continuar com conta Google
              </SecondaryButton>
            )}
          </form>
        </div>
      </div>
    );
  }

  const currentItem = NAV_GROUPS.flatMap((g) => g.items).find(
    (i) => i.id === activeScreen
  );

  const handleUpdateDocStatus = (docId: string, status: AcademicDocument['status']) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status } : d))
    );
    if (onUpdateDocumentStatus) {
      onUpdateDocumentStatus(docId, status);
    } else {
      showToast(`Estado do documento alterado para: ${status}`);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarMobileOpen ? 'fixed inset-y-16 left-0 z-40 block shadow-xl' : 'hidden'
        } lg:block w-[256px] shrink-0 bg-white dark:bg-[#111A26] border-r border-slate-200 dark:border-slate-800 p-3 overflow-y-auto subtle-scroll`}
      >
        <div className="space-y-5 py-2">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-0.5">
              <p className="px-3 pb-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {group.label}
              </p>
              {group.items.map((item) => {
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveScreen(item.id);
                      setSidebarMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6]'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.title}</span>
                    {item.id === 'admin-approvals' && pendingDocs.length > 0 && (
                      <span className="ml-auto font-mono text-[10px] text-amber-700 dark:text-amber-400 tabular-nums">
                        {pendingDocs.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Contextual Admin Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarMobileOpen(!sidebarMobileOpen)}
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
              aria-label="Abrir menu administrativo"
            >
              <Menu size={18} />
            </button>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Administração / {currentItem?.title}
              </p>
              <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                {currentItem?.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar registos..."
                className="h-9 w-52 pl-8 pr-3 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#0E4D8B]"
              />
            </div>
            <PrimaryButton
              size="sm"
              onClick={() => showToast('Exportação de relatório CSV concluída (demo).')}
            >
              Exportar CSV
            </PrimaryButton>
          </div>
        </div>

        {/* 2. Dashboard geral */}
        {activeScreen === 'admin-dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatisticsCard
                label="Documentos publicados"
                value={documents.filter((d) => d.status === 'Aprovado').length}
                detail="Acervo de demonstração"
              />
              <StatisticsCard
                label="Submissões pendentes"
                value={pendingDocs.length}
                detail="Aguardam revisão editorial"
              />
              <StatisticsCard
                label="Universidades ativas"
                value={universities.length}
                detail="Luanda, Huíla e Benguela"
              />
              <StatisticsCard
                label="Downloads totais"
                value="22.630"
                detail="+18% neste semestre (demo)"
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 p-5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-display font-semibold">
                    Downloads por mês (2025 · demo)
                  </h2>
                  <span className="text-xs font-mono text-slate-500">Milhares</span>
                </div>
                <div className="grid grid-cols-6 gap-3 h-44 items-end pt-4 border-b border-slate-100 dark:border-slate-800">
                  {[
                    { m: 'Out', v: 42 },
                    { m: 'Nov', v: 64 },
                    { m: 'Dez', v: 58 },
                    { m: 'Jan', v: 88 },
                    { m: 'Fev', v: 96 },
                    { m: 'Mar', v: 78 },
                  ].map((bar) => (
                    <div key={bar.m} className="flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] font-mono tabular-nums text-slate-500">
                        {(bar.v * 0.05).toFixed(1)}k
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-md bg-[#0E4D8B] dark:bg-[#4A90D9]"
                        style={{ height: `${bar.v}%` }}
                      />
                      <span className="text-[11px] text-slate-500 pb-1">{bar.m}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-display font-semibold">Fila de aprovação</h2>
                  <button
                    type="button"
                    onClick={() => setActiveScreen('admin-approvals')}
                    className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
                  >
                    Gerir
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pendingDocs.length === 0 ? (
                    <p className="py-6 text-xs text-slate-500">
                      Nenhuma submissão pendente no momento.
                    </p>
                  ) : (
                    pendingDocs.map((d) => (
                      <div key={d.id} className="py-3 space-y-2">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                          {d.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {d.universityAcronym} · {d.category}
                        </p>
                        <div className="flex gap-2">
                          <PrimaryButton
                            size="sm"
                            onClick={() => handleUpdateDocStatus(d.id, 'Aprovado')}
                          >
                            Aprovar
                          </PrimaryButton>
                          <SecondaryButton
                            size="sm"
                            onClick={() => handleUpdateDocStatus(d.id, 'Rejeitado')}
                          >
                            Rejeitar
                          </SecondaryButton>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Gestão de universidades */}
        {activeScreen === 'admin-universities' && (
          <div className="space-y-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newUniName.trim() || !newUniAcronym.trim()) return;
                const payload = {
                  acronym: newUniAcronym.trim().toUpperCase(),
                  name: newUniName.trim(),
                  city: newUniCity.trim() || 'Luanda',
                  type: 'Privada' as const,
                  description: 'Nova instituição registada na plataforma.',
                };
                if (onCreateUniversity) {
                  const saved = await onCreateUniversity(payload);
                  if (saved) {
                    setUniversities((prev) => [saved, ...prev]);
                    setNewUniName('');
                    setNewUniAcronym('');
                    return;
                  }
                }
                setUniversities((prev) => [
                  {
                    id: `uni-${Date.now()}`,
                    acronym: payload.acronym,
                    name: payload.name,
                    city: payload.city,
                    type: payload.type,
                    founded: 2015,
                    facultiesCount: 2,
                    coursesCount: 8,
                    documentsCount: 0,
                    studentsCount: 0,
                    description: payload.description,
                    accentColor: '#0E4D8B',
                  },
                  ...prev,
                ]);
                setNewUniName('');
                setNewUniAcronym('');
                showToast('Universidade registada (sessão local).');
              }}
              className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <InputField
                label="Nome da universidade"
                value={newUniName}
                onChange={(e) => setNewUniName(e.target.value)}
                placeholder="Ex.: Universidade Gregório Semedo"
              />
              <InputField
                label="Sigla"
                value={newUniAcronym}
                onChange={(e) => setNewUniAcronym(e.target.value)}
                placeholder="Ex.: UGS"
              />
              <InputField
                label="Cidade"
                value={newUniCity}
                onChange={(e) => setNewUniCity(e.target.value)}
              />
              <PrimaryButton type="submit">
                <Plus size={15} />
                <span>Adicionar</span>
              </PrimaryButton>
            </form>

            <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-3 px-4 font-medium">Instituição</th>
                    <th className="py-3 px-4 font-medium">Cidade</th>
                    <th className="py-3 px-4 font-medium">Tipo</th>
                    <th className="py-3 px-4 font-medium text-right">Faculdades</th>
                    <th className="py-3 px-4 font-medium text-right">Documentos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {universities
                    .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.acronym.toLowerCase().includes(search.toLowerCase()))
                    .map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                          {u.acronym} — {u.name}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{u.city}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{u.type}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{u.facultiesCount}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{u.documentsCount}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Gestão de faculdades */}
        {activeScreen === 'admin-faculties' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Faculdade / Departamento</th>
                  <th className="py-3 px-4 font-medium">Sigla</th>
                  <th className="py-3 px-4 font-medium">Direção</th>
                  <th className="py-3 px-4 font-medium text-right">Cursos</th>
                  <th className="py-3 px-4 font-medium text-right">Documentos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {faculties.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{f.name}</td>
                    <td className="py-3 px-4 font-mono">{f.acronym}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{f.dean}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{f.coursesCount}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{f.documentsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. Gestão de cursos */}
        {activeScreen === 'admin-courses' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Curso</th>
                  <th className="py-3 px-4 font-medium">Grau</th>
                  <th className="py-3 px-4 font-medium text-right">Duração</th>
                  <th className="py-3 px-4 font-medium text-right">Disciplinas</th>
                  <th className="py-3 px-4 font-medium text-right">Materiais</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{c.name}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{c.degree}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{c.durationYears} anos</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{c.subjectsCount}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{c.documentsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. Gestão de disciplinas */}
        {activeScreen === 'admin-subjects' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Código</th>
                  <th className="py-3 px-4 font-medium">Disciplina</th>
                  <th className="py-3 px-4 font-medium">Semestre</th>
                  <th className="py-3 px-4 font-medium text-right">Provas</th>
                  <th className="py-3 px-4 font-medium text-right">Docs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {subjects.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono">{s.code}</td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{s.name}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.semester}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{s.examsCount}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{s.documentsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 7, 8, 9. Documentos / Aprovações / Submissões Pendentes */}
        {(activeScreen === 'admin-documents' ||
          activeScreen === 'admin-approvals' ||
          activeScreen === 'admin-pending') && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Título do documento</th>
                  <th className="py-3 px-4 font-medium">Categoria</th>
                  <th className="py-3 px-4 font-medium">Inst.</th>
                  <th className="py-3 px-4 font-medium">Estado</th>
                  <th className="py-3 px-4 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {documents
                  .filter((d) =>
                    activeScreen === 'admin-pending' || activeScreen === 'admin-approvals'
                      ? d.status !== 'Aprovado'
                      : true
                  )
                  .map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white max-w-xs">
                        {d.title}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{d.category}</td>
                      <td className="py-3 px-4 font-mono">{d.universityAcronym}</td>
                      <td className="py-3 px-4">
                        <StatusInline state={d.status} />
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleUpdateDocStatus(d.id, 'Aprovado')}
                          className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
                        >
                          Aprovar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateDocStatus(d.id, 'Rejeitado')}
                          className="text-red-700 dark:text-red-400 font-medium hover:underline cursor-pointer"
                        >
                          Rejeitar
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Gestão de aulas */}
        {activeScreen === 'admin-lessons' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatisticsCard label="Cursos estruturados" value={LEARNING_COURSES.length} detail="Pré e Universitário" />
              <StatisticsCard
                label="Total de lições"
                value={LEARNING_COURSES.reduce((acc, c) => acc + c.modules.reduce((mAcc, m) => mAcc + m.lessons.length, 0), 0)}
                detail="Vídeos, leituras e exercícios"
              />
              <StatisticsCard label="Flashcards ativos" value={FLASHCARDS_DATA.length} detail="Revisão rápida" />
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-medium">Aula / Lição</th>
                    <th className="py-3 px-4 font-medium">Curso</th>
                    <th className="py-3 px-4 font-medium">Formato</th>
                    <th className="py-3 px-4 font-medium">Duração</th>
                    <th className="py-3 px-4 font-medium text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {LEARNING_COURSES.flatMap((course) =>
                    course.modules.flatMap((mod) =>
                      mod.lessons.map((lesson) => ({ ...lesson, courseTitle: course.title, track: course.track }))
                    )
                  )
                    .filter((l) => l.title.toLowerCase().includes(search.toLowerCase()) || l.courseTitle.toLowerCase().includes(search.toLowerCase()))
                    .map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{l.title}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">{l.courseTitle}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{l.type}</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{l.duration}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => showToast(`A editar aula "${l.title}" (demo).`)}
                            className="text-[#0E4D8B] dark:text-[#66A6E6] font-medium hover:underline cursor-pointer"
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Gestão de provas */}
        {activeScreen === 'admin-exams' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Prova</th>
                  <th className="py-3 px-4 font-medium">Tipo</th>
                  <th className="py-3 px-4 font-medium">Instituição</th>
                  <th className="py-3 px-4 font-medium">Ano</th>
                  <th className="py-3 px-4 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {documents
                  .filter((d) =>
                    ['Exame de Admissão', 'Prova Anterior', 'Prova de Frequência', 'Prova de Exame', 'Prova de Recurso'].includes(d.category)
                  )
                  .filter((d) => d.title.toLowerCase().includes(search.toLowerCase()))
                  .map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white max-w-xs">{d.title}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{d.category}</td>
                      <td className="py-3 px-4 font-mono">{d.universityAcronym}</td>
                      <td className="py-3 px-4 font-mono tabular-nums">{d.year}</td>
                      <td className="py-3 px-4"><StatusInline state={d.status} /></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Gestão de simulados */}
        {activeScreen === 'admin-mock-exams' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatisticsCard label="Simulados publicados" value={exams.length} detail="Pré e Universitário" />
              <StatisticsCard
                label="Total de questões"
                value={exams.reduce((s, e) => s + e.questions.length, 0)}
                detail="Escolha múltipla e escrita"
              />
              <StatisticsCard
                label="Tentativas registadas"
                value={exams.reduce((s, e) => s + e.attempts, 0)}
                detail="Dados demonstrativos"
              />
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-medium">Simulado</th>
                    <th className="py-3 px-4 font-medium">Disciplina</th>
                    <th className="py-3 px-4 font-medium">Dificuldade</th>
                    <th className="py-3 px-4 font-medium text-right">Questões</th>
                    <th className="py-3 px-4 font-medium text-right">Duração</th>
                    <th className="py-3 px-4 font-medium text-right">Tentativas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {exams
                    .filter((e) => e.title.toLowerCase().includes(search.toLowerCase()))
                    .map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{e.title}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{e.subjectName}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{e.difficulty}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{e.questions.length}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{e.durationMinutes} min</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{e.attempts}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Gestão de questões */}
        {activeScreen === 'admin-questions' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Enunciado</th>
                  <th className="py-3 px-4 font-medium">Tópico</th>
                  <th className="py-3 px-4 font-medium">Formato</th>
                  <th className="py-3 px-4 font-medium">Simulado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {exams.flatMap((e) =>
                  e.questions.map((q) => ({ ...q, examTitle: e.title }))
                )
                  .filter((q) => q.question.toLowerCase().includes(search.toLowerCase()) || q.topic.toLowerCase().includes(search.toLowerCase()))
                  .map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white max-w-md">{q.question}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{q.topic}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {q.type === 'written' ? 'Resposta escrita' : 'Escolha múltipla'}
                      </td>
                      <td className="py-3 px-4 text-slate-500 truncate max-w-[200px]">{q.examTitle}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Gestão de resoluções */}
        {activeScreen === 'admin-solutions' && (
          <div className="space-y-3">
            {documents
              .filter((d) => d.category === 'Resolução')
              .map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{d.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {d.universityAcronym} · {d.subjectName} · {d.pages} páginas · {d.year}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusInline state={d.status} />
                    <SecondaryButton
                      size="sm"
                      onClick={() => showToast(`Revisão editorial aberta para "${d.shortTitle}" (demo).`)}
                    >
                      Rever guia
                    </SecondaryButton>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Gestão de conteúdos */}
        {activeScreen === 'admin-contents' && (
          <div className="space-y-4">
            {onOpenGraphicStudio && (
              <div className="p-4 rounded-xl bg-[#EFF6FC] dark:bg-[#13253A] border border-[#B9D7F0] dark:border-[#244365] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-display font-bold text-slate-900 dark:text-white">
                    Estúdio Gráfico (Modo Professor)
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Crie fichas de exercícios, certificados, apresentações e modelos protegidos para estudantes.
                  </p>
                </div>
                <PrimaryButton size="sm" onClick={onOpenGraphicStudio}>
                  Abrir Estúdio Gráfico
                </PrimaryButton>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'Cursos no Centro de Aprendizagem', count: LEARNING_COURSES.length, note: 'Trilhos Pré e Universitário' },
                { label: 'Flashcards de memorização', count: FLASHCARDS_DATA.length, note: 'Cartões frente/verso' },
                { label: 'Documentos na Biblioteca', count: documents.length, note: 'Provas, sebentas e resoluções' },
                { label: 'Simulados ativos', count: exams.length, note: 'Com correção comentada' },
                { label: 'Universidades catalogadas', count: universities.length, note: 'Públicas e privadas' },
                { label: 'Disciplinas estruturadas', count: subjects.length, note: 'Com programa base' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                    {item.count}
                  </p>
                  <p className="text-[11px] text-slate-500">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10. Categorias */}
        {activeScreen === 'admin-categories' && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCategoryName.trim()) return;
                setCategories((prev) => [
                  ...prev,
                  {
                    id: `cat-${Date.now()}`,
                    name: newCategoryName.trim(),
                    count: 0,
                    description: 'Categoria personalizada de demonstração.',
                  },
                ]);
                setNewCategoryName('');
                showToast('Categoria criada.');
              }}
              className="flex gap-2 max-w-md"
            >
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Nova categoria..."
                className="flex-1 h-10 px-3 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs"
              />
              <PrimaryButton type="submit" size="sm">Adicionar</PrimaryButton>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {cat.name}
                    </h3>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {cat.count}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {cat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. Estudantes */}
        {activeScreen === 'admin-students' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Estudante</th>
                  <th className="py-3 px-4 font-medium">Universidade</th>
                  <th className="py-3 px-4 font-medium text-right">Downloads</th>
                  <th className="py-3 px-4 font-medium">Estado</th>
                  <th className="py-3 px-4 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 dark:text-white">{st.name}</p>
                      <p className="text-[11px] text-slate-500">{st.email}</p>
                    </td>
                    <td className="py-3 px-4">{st.university} · {st.course}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{st.downloads}</td>
                    <td className="py-3 px-4"><StatusInline state={st.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setStudents((prev) =>
                            prev.map((item) =>
                              item.id === st.id
                                ? { ...item, status: item.status === 'Ativo' ? 'Suspenso' : 'Ativo' }
                                : item
                            )
                          );
                          showToast(`Estado da conta atualizado.`);
                        }}
                        className="text-[#0E4D8B] dark:text-[#66A6E6] font-medium hover:underline cursor-pointer"
                      >
                        {st.status === 'Ativo' ? 'Suspender' : 'Reativar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 12. Colaboradores */}
        {activeScreen === 'admin-collaborators' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Colaborador</th>
                  <th className="py-3 px-4 font-medium">Perfil</th>
                  <th className="py-3 px-4 font-medium">Âmbito</th>
                  <th className="py-3 px-4 font-medium text-right">Revisões</th>
                  <th className="py-3 px-4 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {collaborators.map((co) => (
                  <tr key={co.id}>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 dark:text-white">{co.name}</p>
                      <p className="text-[11px] text-slate-500">{co.email}</p>
                    </td>
                    <td className="py-3 px-4">{co.role}</td>
                    <td className="py-3 px-4">{co.universityScope}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{co.reviewedCount}</td>
                    <td className="py-3 px-4"><StatusInline state={co.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 13. Comentários */}
        {activeScreen === 'admin-comments' && (
          <div className="space-y-3">
            {posts.flatMap((p) =>
              p.comments.map((cm) => ({ ...cm, postId: p.id, postTitle: p.title }))
            ).map((cm) => (
              <div
                key={cm.id}
                className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex flex-wrap items-start justify-between gap-3"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="text-xs text-slate-500">
                    {cm.authorName} ({cm.authorUniversity}) em “{cm.postTitle}”
                  </p>
                  <p className="text-sm text-slate-900 dark:text-white">{cm.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPosts((prev) =>
                      prev.map((p) =>
                        p.id === cm.postId
                          ? { ...p, comments: p.comments.filter((c) => c.id !== cm.id) }
                          : p
                      )
                    );
                    showToast('Comentário removido pela moderação (demo).');
                  }}
                  className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 14. Denúncias */}
        {activeScreen === 'admin-reports' && (
          <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Conteúdo</th>
                  <th className="py-3 px-4 font-medium">Motivo</th>
                  <th className="py-3 px-4 font-medium">Gravidade</th>
                  <th className="py-3 px-4 font-medium">Estado</th>
                  <th className="py-3 px-4 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{r.documentTitle}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{r.reason}</td>
                    <td className="py-3 px-4">{r.severity}</td>
                    <td className="py-3 px-4"><StatusInline state={r.status} /></td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setReports((prev) =>
                            prev.map((item) =>
                              item.id === r.id ? { ...item, status: 'Resolvida' } : item
                            )
                          );
                          showToast('Denúncia marcada como resolvida.');
                        }}
                        className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
                      >
                        Resolver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 15. Estatísticas e relatórios */}
        {activeScreen === 'admin-analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatisticsCard label="Exames de Admissão" value="44%" detail="Participação nos downloads" />
              <StatisticsCard label="Provas Anteriores" value="31%" detail="Parcelares e finais" />
              <StatisticsCard label="Sebentas e Manuais" value="25%" detail="Leitura contínua" />
            </div>
            <div className="p-5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="text-sm font-display font-semibold">Volume de documentos por universidade</h2>
              <div className="space-y-3">
                {universities.map((u) => {
                  const pct = Math.min(100, Math.round((u.documentsCount / 1500) * 100));
                  return (
                    <div key={u.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-900 dark:text-white">{u.acronym} — {u.name}</span>
                        <span className="font-mono tabular-nums text-slate-500">{u.documentsCount} docs</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.max(4, pct)}%`, backgroundColor: u.accentColor }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 16. Configurações gerais */}
        {activeScreen === 'admin-settings' && (
          <div className="max-w-xl p-6 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-5">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Identidade provisória da plataforma
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                O nome alterado aqui atualiza imediatamente todo o protótipo mobile e web.
              </p>
            </div>
            <InputField
              label="Nome provisório da marca"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
            />
            <div className="flex gap-2 flex-wrap">
              {['EXAVO', 'SaberAO', 'BiblioAO', 'Kamba Académico'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setBrandName(preset);
                    showToast(`Marca provisória alterada para "${preset}".`);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:border-[#0E4D8B] cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
            <PrimaryButton onClick={() => showToast('Configurações gerais guardadas (demo).')}>
              Guardar configurações
            </PrimaryButton>
          </div>
        )}
      </main>
    </div>
  );
}
