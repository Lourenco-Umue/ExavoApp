import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  GraduationCap,
  MapPin,
  MessageSquare,
  PenTool,
  Scale,
  TrendingUp,
} from 'lucide-react';
import {
  AcademicDocument,
  Course,
  Faculty,
  MobileScreenId,
  StudentProfileState,
  Subject,
  University,
} from '../../../data/types';
import { ASSETS } from '../../../data/mockData';
import {
  CategoryChip,
  CourseCard,
  DocumentCard,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  SearchBar,
  SubjectCard,
  UniversityCard,
} from '../../ui/ReusableKit';

interface CoreProps {
  screen: MobileScreenId;
  profile: StudentProfileState;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfileState>>;
  universities: University[];
  faculties: Faculty[];
  courses: Course[];
  subjects: Subject[];
  documents: AcademicDocument[];
  favoriteIds: string[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedUniId: string;
  setSelectedUniId: (id: string) => void;
  selectedCourseId: string;
  setSelectedCourseId: (id: string) => void;
  selectedSubjectId: string;
  setSelectedSubjectId: (id: string) => void;
  onOpenDocument: (id: string) => void;
  onOpenOptions: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenFilters: () => void;
  filterUniversityId: string;
  filterCategory: string;
  filterYear: string;
  navigate: (screen: MobileScreenId) => void;
  unreadNotificationsCount: number;
  onOpenGraphicStudio?: () => void;
  showToast: (msg: string) => void;
}

export function CoreDiscoveryScreens({
  screen,
  profile,
  setProfile,
  universities,
  faculties,
  courses,
  subjects,
  documents,
  favoriteIds,
  searchQuery,
  setSearchQuery,
  selectedUniId,
  setSelectedUniId,
  selectedCourseId,
  setSelectedCourseId,
  selectedSubjectId,
  setSelectedSubjectId,
  onOpenDocument,
  onOpenOptions,
  onToggleFavorite,
  onOpenFilters,
  filterUniversityId,
  filterCategory,
  filterYear,
  navigate,
  unreadNotificationsCount,
  onOpenGraphicStudio,
  showToast,
}: CoreProps) {
  const [resultViewState, setResultViewState] = useState<'normal' | 'loading' | 'error'>('normal');
  const [followedUnis, setFollowedUnis] = useState<string[]>(['uan', 'ucan']);

  const myUni = universities.find((u) => u.id === profile.universityId) || universities[0];
  const myCourse = courses.find((c) => c.id === profile.courseId) || courses[0];

  const recentSearches = [
    'Exame de Admissão Matemática UAN',
    'Direito Constitucional CRA',
    'Cálculo I parcelar',
    'Contabilidade PGC',
  ];

  // 11. HOME / Página inicial
  if (screen === 'home') {
    const continueDoc = documents.find((d) => (d.readProgress || 0) > 0) || documents[0];
    const entranceExams = documents.filter((d) => d.category === 'Exame de Admissão');
    const popularDocs = [...documents].sort((a, b) => b.downloads - a.downloads).slice(0, 3);
    const recentDocs = documents.filter((d) => d.isRecent).slice(0, 3);
    const firstName = profile.name.split(' ')[0];

    const isPreUni = profile.track === 'pre-universitario';
    const quickCategories = isPreUni
      ? [
          { label: 'Admissão', icon: <GraduationCap size={18} />, target: 'entrance-exams' as MobileScreenId },
          { label: 'Aulas', icon: <BookOpen size={18} />, target: 'learn-hub' as MobileScreenId },
          { label: 'Comparar', icon: <Scale size={18} />, target: 'uni-compare' as MobileScreenId },
          { label: 'Plano', icon: <TrendingUp size={18} />, target: 'study-plan' as MobileScreenId },
        ]
      : [
          { label: 'Provas', icon: <FileText size={18} />, target: 'past-exams' as MobileScreenId },
          { label: 'Sebentas', icon: <BookOpen size={18} />, target: 'handouts' as MobileScreenId },
          { label: 'Aulas', icon: <FileCheck2 size={18} />, target: 'learn-hub' as MobileScreenId },
          { label: 'Progresso', icon: <TrendingUp size={18} />, target: 'progress' as MobileScreenId },
        ];

    return (
      <div className="p-4 space-y-5 pb-8">
        {/* Track Segmented Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setProfile((prev) => ({ ...prev, track: 'pre-universitario' }));
              showToast('Experiência: Pré-Universitário');
            }}
            className={`py-2 px-2.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isPreUni
                ? 'bg-white dark:bg-slate-800 text-[#0E4D8B] dark:text-[#66A6E6] shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Pré-Universitário
          </button>
          <button
            type="button"
            onClick={() => {
              setProfile((prev) => ({ ...prev, track: 'universitario' }));
              showToast('Experiência: Universitário');
            }}
            className={`py-2 px-2.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              !isPreUni
                ? 'bg-white dark:bg-slate-800 text-[#0E4D8B] dark:text-[#66A6E6] shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Universitário
          </button>
        </div>

        {/* Personalized greeting + University */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Olá, {firstName}
            </p>
            <h1 className="mt-0.5 text-xl font-display font-bold text-slate-900 dark:text-white leading-tight">
              {isPreUni ? 'Preparação para admissão' : 'Painel universitário'}
            </h1>
            <button
              type="button"
              onClick={() => {
                setSelectedUniId(myUni.id);
                navigate('university-detail');
              }}
              className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
            >
              <MapPin size={13} />
              <span>
                {isPreUni ? `Objetivo: ${myUni.acronym}` : `${myUni.acronym} · ${myCourse.name}`}
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate('notifications')}
            aria-label="Abrir notificações"
            className="relative min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
          >
            <Bell size={18} />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B45309] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
        </div>

        {/* Highlighted Search Bar */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={
            isPreUni
              ? 'Procurar exames de admissão ou aulas...'
              : 'Procurar sebentas, frequências ou recursos...'
          }
          readOnly
          onClick={() => navigate('search')}
          onFilterClick={onOpenFilters}
        />

        {/* Quick Categories */}
        <div className="grid grid-cols-4 gap-2">
          {quickCategories.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => navigate(cat.target)}
              className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] dark:hover:border-[#4A90D9] text-slate-700 dark:text-slate-200 transition-colors cursor-pointer min-h-[72px]"
            >
              <span className="text-[#0E4D8B] dark:text-[#66A6E6]">{cat.icon}</span>
              <span className="text-[11px] font-medium whitespace-nowrap">{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Virtual Academic Tutor Shortcut */}
        <button
          type="button"
          onClick={() => navigate('tutor')}
          className="w-full p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[#B45309] dark:text-amber-400 flex items-center justify-center shrink-0">
              <MessageSquare size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                Assistente Académico (protótipo)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Explicações passo a passo, exercícios e plano de revisão
              </p>
            </div>
          </div>
          <ArrowRight size={15} className="text-slate-400 shrink-0" />
        </button>

        {/* Graphic Studio Shortcut */}
        {onOpenGraphicStudio && (
          <button
            type="button"
            onClick={onOpenGraphicStudio}
            className="w-full p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6] flex items-center justify-center shrink-0">
                <PenTool size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  Estúdio Gráfico Académico
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Crie capas, apresentações, mapas mentais e gráficos A4
                </p>
              </div>
            </div>
            <ArrowRight size={15} className="text-slate-400 shrink-0" />
          </button>
        )}

        {/* Continue Studying */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Continuar a estudar
            </h2>
            <button
              type="button"
              onClick={() => navigate('reading-history')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Histórico
            </button>
          </div>
          <div className="p-4 rounded-xl bg-[#0E4D8B] dark:bg-[#153558] text-white space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] text-white/80">
                  {continueDoc.category} · {continueDoc.universityAcronym}
                </p>
                <h3 className="mt-1 text-sm font-semibold leading-snug line-clamp-2">
                  {continueDoc.title}
                </h3>
              </div>
              <span className="text-xs font-mono font-medium bg-white/15 px-2 py-1 rounded-md shrink-0 tabular-nums">
                {continueDoc.readProgress || 65}%
              </span>
            </div>
            <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full"
                style={{ width: `${continueDoc.readProgress || 65}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => onOpenDocument(continueDoc.id)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline cursor-pointer"
            >
              <span>Retomar leitura</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </section>

        {/* Entrance Exams */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Exames de admissão
            </h2>
            <button
              type="button"
              onClick={() => navigate('entrance-exams')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Ver todos
            </button>
          </div>
          <div className="space-y-2.5">
            {entranceExams.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                isFavorite={favoriteIds.includes(doc.id)}
                onOpen={() => onOpenDocument(doc.id)}
                onToggleFavorite={() => onToggleFavorite(doc.id)}
                onOpenOptions={() => onOpenOptions(doc.id)}
              />
            ))}
          </div>
        </section>

        {/* Popular Universities */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Universidades populares
            </h2>
            <button
              type="button"
              onClick={() => navigate('universities')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Ver lista
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {universities.slice(0, 5).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setSelectedUniId(u.id);
                  navigate('university-detail');
                }}
                className="min-w-[138px] p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] dark:hover:border-[#4A90D9] text-left shrink-0 transition-colors cursor-pointer"
              >
                <div
                  className="w-9 h-9 rounded-lg text-white text-[11px] font-display font-bold flex items-center justify-center mb-2.5"
                  style={{ backgroundColor: u.accentColor }}
                >
                  {u.acronym.slice(0, 4)}
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {u.acronym}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {u.documentsCount} docs
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Featured Courses */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Cursos em destaque
            </h2>
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Explorar
            </button>
          </div>
          <div className="space-y-2">
            {courses.slice(0, 3).map((c) => {
              const uni = universities.find((u) => u.id === c.universityId);
              return (
                <CourseCard
                  key={c.id}
                  course={c}
                  universityAcronym={uni?.acronym}
                  onClick={() => {
                    setSelectedCourseId(c.id);
                    navigate('course-detail');
                  }}
                />
              );
            })}
          </div>
        </section>

        {/* Recently Published */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Recentemente publicados
            </h2>
            <button
              type="button"
              onClick={() => navigate('recent-docs')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Ver mais
            </button>
          </div>
          <div className="space-y-2.5">
            {recentDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                compact
                isFavorite={favoriteIds.includes(doc.id)}
                onOpen={() => onOpenDocument(doc.id)}
                onToggleFavorite={() => onToggleFavorite(doc.id)}
              />
            ))}
          </div>
        </section>

        {/* Most Downloaded */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Mais descarregados
            </h2>
            <button
              type="button"
              onClick={() => navigate('popular-docs')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Ranking
            </button>
          </div>
          <div className="space-y-2.5">
            {popularDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                compact
                isFavorite={favoriteIds.includes(doc.id)}
                onOpen={() => onOpenDocument(doc.id)}
                onToggleFavorite={() => onToggleFavorite(doc.id)}
              />
            ))}
          </div>
        </section>

        {/* Personalized Recommendations + Community shortcut */}
        <section className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2.5">
          <p className="text-[11px] font-medium text-[#B45309] dark:text-amber-400">
            Recomendado para {myCourse.name}
          </p>
          <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
            Treina com simulados cronometrados e tira dúvidas na comunidade
          </h3>
          <div className="flex gap-2 pt-1">
            <PrimaryButton size="sm" onClick={() => navigate('mock-exams')}>
              Abrir simulados
            </PrimaryButton>
            <button
              type="button"
              onClick={() => navigate('community')}
              className="px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Comunidade
            </button>
          </div>
        </section>
      </div>
    );
  }

  // 12. Pesquisa de materiais
  if (screen === 'search') {
    return (
      <div className="p-4 space-y-5">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Pesquisar por tema, disciplina ou universidade"
          onSubmit={() => navigate('search-results')}
          onFilterClick={onOpenFilters}
        />

        <section className="space-y-2.5">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Pesquisas recentes
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setSearchQuery(term.split(' ')[0]);
                  navigate('search-results');
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
              >
                <Clock size={15} className="text-slate-400 shrink-0" />
                <span className="truncate">{term}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Explorar por estrutura
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Universidades', icon: <Building2 size={18} />, target: 'universities' as MobileScreenId },
              { label: 'Faculdades', icon: <Building2 size={18} />, target: 'faculties' as MobileScreenId },
              { label: 'Cursos', icon: <GraduationCap size={18} />, target: 'courses' as MobileScreenId },
              { label: 'Disciplinas', icon: <BookOpen size={18} />, target: 'subjects' as MobileScreenId },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.target)}
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 hover:border-[#0E4D8B] cursor-pointer"
              >
                <span className="text-[#0E4D8B] dark:text-[#66A6E6]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </section>

        <PrimaryButton fullWidth onClick={() => navigate('search-results')}>
          Ver resultados ({documents.length})
        </PrimaryButton>
      </div>
    );
  }

  // 13. Resultados da pesquisa
  if (screen === 'search-results') {
    const q = searchQuery.trim().toLowerCase();
    const filtered = documents.filter((d) => {
      const matchesQ =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.subjectName.toLowerCase().includes(q) ||
        d.universityAcronym.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q);
      const matchesUni = filterUniversityId === 'all' || d.universityId === filterUniversityId;
      const matchesCat = filterCategory === 'Todas' || d.category === filterCategory;
      const matchesYear = filterYear === 'Todos' || String(d.year) === filterYear;
      return matchesQ && matchesUni && matchesCat && matchesYear;
    });

    return (
      <div className="p-4 space-y-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onFilterClick={onOpenFilters}
        />

        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filtered.length} resultado{filtered.length === 1 ? '' : 's'} · demo
          </p>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['normal', 'loading', 'error'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setResultViewState(st)}
                className={`px-2 py-1 text-[10px] font-medium rounded-md cursor-pointer ${
                  resultViewState === st
                    ? 'bg-white dark:bg-[#111A26] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {st === 'normal' ? 'Lista' : st === 'loading' ? 'Loading' : 'Erro'}
              </button>
            ))}
          </div>
        </div>

        {resultViewState === 'loading' ? (
          <LoadingState />
        ) : resultViewState === 'error' ? (
          <ErrorState onRetry={() => setResultViewState('normal')} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Sem resultados para esta pesquisa"
            description="Tenta ajustar os filtros de universidade, categoria ou ano letivo."
            actionLabel="Limpar pesquisa"
            onAction={() => setSearchQuery('')}
          />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                isFavorite={favoriteIds.includes(doc.id)}
                onOpen={() => onOpenDocument(doc.id)}
                onToggleFavorite={() => onToggleFavorite(doc.id)}
                onOpenOptions={() => onOpenOptions(doc.id)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // 14. Lista de universidades
  if (screen === 'universities') {
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <CategoryChip label="Todas" active />
          <CategoryChip label="Públicas" onClick={() => showToast('Filtro: Universidades públicas (demo)')} />
          <CategoryChip label="Privadas" onClick={() => showToast('Filtro: Universidades privadas (demo)')} />
          <CategoryChip label="Luanda" onClick={() => showToast('Filtro: Província de Luanda (demo)')} />
        </div>
        <div className="space-y-2.5">
          {universities.map((u) => (
            <UniversityCard
              key={u.id}
              uni={u}
              selected={profile.universityId === u.id}
              onClick={() => {
                setSelectedUniId(u.id);
                navigate('university-detail');
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // 15. Detalhes da universidade
  if (screen === 'university-detail') {
    const uni = universities.find((u) => u.id === selectedUniId) || universities[0];
    const uniFaculties = faculties.filter((f) => f.universityId === uni.id);
    const uniDocs = documents.filter((d) => d.universityId === uni.id);
    const isFollowed = followedUnis.includes(uni.id);

    return (
      <div className="pb-6">
        <div className="relative h-36 overflow-hidden bg-slate-900">
          <img
            src={ASSETS.heroCampus}
            alt={uni.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-white flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] text-white/80">
                {uni.city} · {uni.type} · Fundada em {uni.founded}
              </p>
              <h1 className="text-lg font-display font-bold leading-tight">{uni.acronym}</h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setFollowedUnis((prev) =>
                  isFollowed ? prev.filter((id) => id !== uni.id) : [...prev, uni.id]
                );
                showToast(isFollowed ? `Deixou de seguir ${uni.acronym}` : `A seguir ${uni.acronym}`);
              }}
              className="px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              {isFollowed && <CheckCircle2 size={13} />}
              <span>{isFollowed ? 'A seguir' : 'Seguir'}</span>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-5">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              {uni.name}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {uni.description}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
              <p className="text-base font-display font-bold tabular-nums">{uni.facultiesCount}</p>
              <p className="text-[11px] text-slate-500">Faculdades</p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
              <p className="text-base font-display font-bold tabular-nums">{uni.coursesCount}</p>
              <p className="text-[11px] text-slate-500">Cursos</p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
              <p className="text-base font-display font-bold tabular-nums">{uni.documentsCount}</p>
              <p className="text-[11px] text-slate-500">Documentos</p>
            </div>
          </div>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-semibold">Faculdades e departamentos</h3>
              <button
                type="button"
                onClick={() => navigate('faculties')}
                className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
              >
                Ver todas
              </button>
            </div>
            <div className="space-y-2">
              {(uniFaculties.length ? uniFaculties : faculties.slice(0, 3)).map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => navigate('courses')}
                  className="w-full p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-left cursor-pointer hover:border-slate-300"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{fac.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {fac.acronym} · {fac.coursesCount} cursos · {fac.documentsCount} materiais
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-display font-semibold">Materiais populares</h3>
            {(uniDocs.length ? uniDocs : documents.slice(0, 2)).map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                compact
                isFavorite={favoriteIds.includes(doc.id)}
                onOpen={() => onOpenDocument(doc.id)}
                onToggleFavorite={() => onToggleFavorite(doc.id)}
              />
            ))}
          </section>
        </div>
      </div>
    );
  }

  // 16. Lista de faculdades
  if (screen === 'faculties') {
    return (
      <div className="p-4 space-y-3">
        {faculties.map((f) => {
          const uni = universities.find((u) => u.id === f.universityId);
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => navigate('courses')}
              className="w-full p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] text-left cursor-pointer"
            >
              <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
                {uni?.acronym} · {f.acronym}
              </p>
              <h3 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                {f.name}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {f.coursesCount} cursos · {f.documentsCount} docs · {f.dean}
              </p>
            </button>
          );
        })}
      </div>
    );
  }

  // 17. Lista de cursos
  if (screen === 'courses') {
    return (
      <div className="p-4 space-y-3">
        {courses.map((c) => {
          const uni = universities.find((u) => u.id === c.universityId);
          return (
            <CourseCard
              key={c.id}
              course={c}
              universityAcronym={uni?.acronym}
              onClick={() => {
                setSelectedCourseId(c.id);
                navigate('course-detail');
              }}
            />
          );
        })}
      </div>
    );
  }

  // 18. Detalhes do curso
  if (screen === 'course-detail') {
    const course = courses.find((c) => c.id === selectedCourseId) || courses[0];
    const uni = universities.find((u) => u.id === course.universityId);
    const courseSubjects = subjects.filter((s) => s.courseId === course.id);
    const displaySubjects = courseSubjects.length ? courseSubjects : subjects.slice(0, 4);

    return (
      <div className="p-4 space-y-5">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            {uni?.name} · {course.degree}
          </p>
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            {course.name}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {course.description}
          </p>
          <p className="pt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {course.durationYears} anos · {course.subjectsCount} disciplinas · {course.documentsCount} materiais
          </p>
        </div>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold">Disciplinas do plano</h2>
            <button
              type="button"
              onClick={() => navigate('subjects')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Ver todas
            </button>
          </div>
          {displaySubjects.map((s) => (
            <SubjectCard
              key={s.id}
              subject={s}
              onClick={() => {
                setSelectedSubjectId(s.id);
                navigate('subject-detail');
              }}
            />
          ))}
        </section>
      </div>
    );
  }

  // 19. Lista de disciplinas
  if (screen === 'subjects') {
    return (
      <div className="p-4 space-y-2.5">
        {subjects.map((s) => (
          <SubjectCard
            key={s.id}
            subject={s}
            onClick={() => {
              setSelectedSubjectId(s.id);
              navigate('subject-detail');
            }}
          />
        ))}
      </div>
    );
  }

  // 20. Detalhes da disciplina
  const subject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const subDocs = documents.filter((d) => d.subjectId === subject.id);
  return (
    <div className="p-4 space-y-5">
      <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2">
        <p className="text-xs font-mono text-[#0E4D8B] dark:text-[#66A6E6]">
          {subject.code} · {subject.semester} · {subject.credits} créditos
        </p>
        <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          {subject.name}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {subject.documentsCount} documentos · {subject.examsCount} provas anteriores
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-display font-semibold">Conteúdos programáticos</h2>
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {subject.syllabus.map((topic, idx) => (
            <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[#0E4D8B] dark:text-[#66A6E6] shrink-0">
                0{idx + 1}.
              </span>
              <span>{topic}</span>
            </div>
          ))}
        </div>
      </section>

      <PrimaryButton fullWidth onClick={() => navigate('mock-exams')}>
        Praticar simulado desta disciplina
      </PrimaryButton>

      <section className="space-y-2.5">
        <h2 className="text-sm font-display font-semibold">Provas e sebentas</h2>
        {(subDocs.length ? subDocs : documents.slice(0, 2)).map((doc) => (
          <DocumentCard
            key={doc.id}
            doc={doc}
            isFavorite={favoriteIds.includes(doc.id)}
            onOpen={() => onOpenDocument(doc.id)}
            onToggleFavorite={() => onToggleFavorite(doc.id)}
            onOpenOptions={() => onOpenOptions(doc.id)}
          />
        ))}
      </section>
    </div>
  );
}
