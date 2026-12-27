import React from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  ChevronRight,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  MoreVertical,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  AcademicDocument,
  Course,
  DocumentCategory,
  NotificationItem,
  OtherStudentProfile,
  Subject,
  University,
} from '../../data/types';
import { ASSETS } from '../../data/mockData';

/* ---------------- Buttons ---------------- */

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function PrimaryButton({
  children,
  className = '',
  fullWidth,
  size = 'md',
  ...props
}: ButtonProps) {
  const sizes = {
    sm: 'px-3.5 py-2 text-xs min-h-[36px]',
    md: 'px-4 py-2.5 text-sm min-h-[44px]',
    lg: 'px-5 py-3 text-sm min-h-[48px]',
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap shrink-0 bg-[#0E4D8B] text-white hover:bg-[#0B3D6F] dark:bg-[#2F75BA] dark:hover:bg-[#3E85CB] active:scale-[0.985] transition-all disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D8B]/40 cursor-pointer ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = '',
  fullWidth,
  size = 'md',
  ...props
}: ButtonProps) {
  const sizes = {
    sm: 'px-3.5 py-2 text-xs min-h-[36px]',
    md: 'px-4 py-2.5 text-sm min-h-[44px]',
    lg: 'px-5 py-3 text-sm min-h-[48px]',
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap shrink-0 bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 active:scale-[0.985] transition-all disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40 cursor-pointer ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------------- Input Field ---------------- */

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helper?: string;
  error?: string;
  icon?: React.ReactNode;
}

export function InputField({
  label,
  helper,
  error,
  icon,
  className = '',
  ...props
}: InputFieldProps) {
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none">
            {icon}
          </span>
        )}
        <input
          {...props}
          className={`w-full min-h-[44px] rounded-xl bg-white dark:bg-[#111A26] border ${
            error
              ? 'border-red-500 focus:ring-red-500/20'
              : 'border-slate-200 dark:border-slate-700/80 focus:border-[#0E4D8B] dark:focus:border-[#4A90D9] focus:ring-[#0E4D8B]/15'
          } ${icon ? 'pl-10' : 'pl-3.5'} pr-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${className}`}
        />
      </div>
      {error ? (
        <span className="block text-xs text-red-600 dark:text-red-400">{error}</span>
      ) : (
        helper && (
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            {helper}
          </span>
        )
      )}
    </label>
  );
}

/* ---------------- Search Bar ---------------- */

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onFilterClick?: () => void;
  onSubmit?: () => void;
  onFocus?: () => void;
  readOnly?: boolean;
  onClick?: () => void;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Pesquisar provas, sebentas ou disciplinas...',
  onFilterClick,
  onSubmit,
  onFocus,
  readOnly,
  onClick,
}: SearchBarProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className="relative flex items-center gap-2"
    >
      <div className="relative flex-1">
        <Search
          size={17}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onClick={onClick}
          readOnly={readOnly}
          placeholder={placeholder}
          className={`w-full min-h-[44px] pl-10 pr-9 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0E4D8B] dark:focus:border-[#4A90D9] focus:ring-2 focus:ring-[#0E4D8B]/15 transition-colors ${
            readOnly ? 'cursor-pointer' : ''
          }`}
        />
        {value && !readOnly && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Limpar pesquisa"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X size={15} />
          </button>
        )}
      </div>
      {onFilterClick && (
        <button
          type="button"
          onClick={onFilterClick}
          aria-label="Abrir filtros"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-[#0E4D8B] dark:hover:border-[#4A90D9] transition-colors cursor-pointer shrink-0"
        >
          <SlidersHorizontal size={17} />
        </button>
      )}
    </form>
  );
}

/* ---------------- Interactive Category Chip ---------------- */

interface CategoryChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export function CategoryChip({ label, active, onClick }: CategoryChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3.5 py-2 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
        active
          ? 'bg-[#0E4D8B] text-white border-[#0E4D8B] dark:bg-[#2F75BA] dark:border-[#2F75BA]'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-[#111A26] dark:text-slate-300 dark:border-slate-700/80 dark:hover:bg-slate-800'
      }`}
    >
      {label}
    </button>
  );
}

/* ---------------- Statistics Card ---------------- */

interface StatisticsCardProps {
  label: string;
  value: string | number;
  detail?: string;
}

export function StatisticsCard({ label, value, detail }: StatisticsCardProps) {
  return (
    <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1.5 text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
        {value}
      </p>
      {detail && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {detail}
        </p>
      )}
    </div>
  );
}

/* ---------------- Document Cover Helper ---------------- */

export function DocumentCoverThumb({
  doc,
  className = 'w-14 h-20',
}: {
  doc: AcademicDocument;
  className?: string;
}) {
  const imageSrc =
    doc.coverType === 'calculus'
      ? ASSETS.coverCalculus
      : doc.coverType === 'law'
      ? ASSETS.coverLaw
      : doc.coverType === 'medicine'
      ? ASSETS.coverMedicine
      : null;

  if (imageSrc) {
    return (
      <div
        className={`relative overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 ${className}`}
      >
        <img
          src={imageSrc}
          alt={doc.shortTitle}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <span className="absolute bottom-1.5 left-1.5 right-1.5 text-[9px] font-mono font-medium text-white/95 truncate">
          {doc.universityAcronym}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-lg shrink-0 flex flex-col justify-between p-2 text-white ${className}`}
      style={{ backgroundColor: doc.coverColor || '#0E4D8B' }}
    >
      <span className="text-[8px] font-mono tracking-wider opacity-85 uppercase">
        PDF · {doc.year}
      </span>
      <span className="text-[9px] font-display font-semibold leading-tight line-clamp-2">
        {doc.universityAcronym}
      </span>
    </div>
  );
}

/* ---------------- Document Card ---------------- */

interface DocumentCardProps {
  doc: AcademicDocument;
  isFavorite?: boolean;
  onOpen: () => void;
  onToggleFavorite?: () => void;
  onOpenOptions?: () => void;
  compact?: boolean;
}

export function DocumentCard({
  doc,
  isFavorite,
  onOpen,
  onToggleFavorite,
  onOpenOptions,
  compact,
}: DocumentCardProps) {
  return (
    <article className="group flex items-start gap-3.5 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
      <button
        type="button"
        onClick={onOpen}
        className="flex items-start gap-3.5 flex-1 min-w-0 text-left cursor-pointer"
      >
        <DocumentCoverThumb
          doc={doc}
          className={compact ? 'w-12 h-16' : 'w-14 h-[74px]'}
        />
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6] truncate">
            {doc.category} · {doc.universityAcronym} · {doc.year}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[#0E4D8B] dark:group-hover:text-[#66A6E6] transition-colors">
            {doc.title}
          </h3>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
            {doc.subjectName} · {doc.pages} págs. · {doc.downloads.toLocaleString('pt-PT')} downloads
          </p>
          {typeof doc.readProgress === 'number' && doc.readProgress > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0E4D8B] dark:bg-[#4A90D9] rounded-full"
                  style={{ width: `${doc.readProgress}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {doc.readProgress}%
              </span>
            </div>
          )}
        </div>
      </button>

      <div className="flex flex-col items-center gap-1 shrink-0">
        {onToggleFavorite && (
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
            className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isFavorite
                ? 'text-[#B45309] dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        )}
        {onOpenOptions && (
          <button
            type="button"
            onClick={onOpenOptions}
            aria-label="Opções do documento"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <MoreVertical size={16} />
          </button>
        )}
      </div>
    </article>
  );
}

/* ---------------- University Card ---------------- */

export function UniversityCard({
  uni,
  onClick,
  selected,
}: {
  uni: University;
  onClick: () => void;
  selected?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
        selected
          ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
          : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-xs font-display font-bold shrink-0"
        style={{ backgroundColor: uni.accentColor }}
      >
        {uni.acronym.slice(0, 4)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
          {uni.name}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
          {uni.city} · {uni.type} · {uni.documentsCount} docs
        </p>
      </div>
      <ChevronRight size={17} className="text-slate-400 shrink-0" />
    </button>
  );
}

/* ---------------- Course Card ---------------- */

export function CourseCard({
  course,
  universityAcronym,
  onClick,
}: {
  course: Course;
  universityAcronym?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3.5 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-left transition-colors cursor-pointer"
    >
      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0E4D8B] dark:text-[#66A6E6] flex items-center justify-center shrink-0">
        <GraduationCap size={19} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
          {course.name}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
          {universityAcronym ? `${universityAcronym} · ` : ''}
          {course.degree} · {course.durationYears} anos · {course.documentsCount} materiais
        </p>
      </div>
      <ChevronRight size={17} className="text-slate-400 shrink-0" />
    </button>
  );
}

/* ---------------- Subject Card ---------------- */

export function SubjectCard({
  subject,
  onClick,
}: {
  subject: Subject;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3.5 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-left transition-colors cursor-pointer"
    >
      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
        <BookOpen size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
          {subject.name}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
          {subject.code} · {subject.semester} · {subject.documentsCount} docs · {subject.examsCount} provas
        </p>
      </div>
      <ChevronRight size={17} className="text-slate-400 shrink-0" />
    </button>
  );
}

/* ---------------- Notification Card ---------------- */

export function NotificationCard({
  item,
  onClick,
}: {
  item: NotificationItem;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
        item.read
          ? 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
          : 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#B9D7F0] dark:border-[#244365]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
          {item.category} · {item.time}
        </p>
        {!item.read && (
          <span className="text-[10px] font-semibold text-[#0E4D8B] dark:text-[#66A6E6]">
            Nova
          </span>
        )}
      </div>
      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {item.title}
      </p>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        {item.message}
      </p>
    </button>
  );
}

/* ---------------- Profile Card ---------------- */

export function ProfileCard({
  student,
  onClick,
  isFollowing,
  onToggleFollow,
}: {
  student: OtherStudentProfile;
  onClick?: () => void;
  isFollowing?: boolean;
  onToggleFollow?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
      >
        <div className="w-11 h-11 rounded-full bg-[#0E4D8B]/10 dark:bg-[#4A90D9]/15 text-[#0E4D8B] dark:text-[#66A6E6] font-display font-semibold text-sm flex items-center justify-center shrink-0">
          {student.initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {student.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {student.course} · {student.university} · {student.year}
          </p>
        </div>
      </button>
      {onToggleFollow && (
        <button
          type="button"
          onClick={onToggleFollow}
          className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isFollowing
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              : 'bg-[#0E4D8B] text-white dark:bg-[#2F75BA]'
          }`}
        >
          {isFollowing ? 'A seguir' : 'Seguir'}
        </button>
      )}
    </div>
  );
}

/* ---------------- Empty / Loading / Error States ---------------- */

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 rounded-xl bg-white dark:bg-[#111A26] border border-dashed border-slate-300 dark:border-slate-700">
      <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
        <FileText size={20} />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <PrimaryButton size="sm" onClick={onAction}>
            {actionLabel}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}

export function LoadingState({ message = 'A carregar conteúdos académicos...' }: { message?: string }) {
  return (
    <div className="space-y-3" aria-live="polite">
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Loader2 size={14} className="animate-spin text-[#0E4D8B] dark:text-[#4A90D9]" />
        <span>{message}</span>
      </div>
      {[1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="flex gap-3.5 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 animate-pulse"
        >
          <div className="w-14 h-[72px] rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-2.5 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-3.5 w-4/5 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-2.5 w-3/5 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  title = 'Não foi possível carregar os dados',
  description = 'Verifique a ligação ou tente novamente dentro de instantes.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-8 px-5 rounded-xl bg-red-50/70 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50">
      <AlertCircle size={22} className="text-red-600 dark:text-red-400" />
      <h3 className="mt-2.5 text-sm font-semibold text-red-900 dark:text-red-200">
        {title}
      </h3>
      <p className="mt-1 text-xs text-red-700 dark:text-red-300/90 max-w-xs">
        {description}
      </p>
      {onRetry && (
        <div className="mt-4">
          <SecondaryButton size="sm" onClick={onRetry}>
            Tentar novamente
          </SecondaryButton>
        </div>
      )}
    </div>
  );
}

/* ---------------- Filter Modal ---------------- */

export function FilterModal({
  open,
  onClose,
  universities,
  selectedUniversityId,
  onSelectUniversity,
  selectedCategory,
  onSelectCategory,
  selectedYear,
  onSelectYear,
  onReset,
}: {
  open: boolean;
  onClose: () => void;
  universities: University[];
  selectedUniversityId: string;
  onSelectUniversity: (id: string) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedYear: string;
  onSelectYear: (yr: string) => void;
  onReset: () => void;
}) {
  if (!open) return null;
  const categories: (DocumentCategory | 'Todas')[] = [
    'Todas',
    'Exame de Admissão',
    'Prova Anterior',
    'Resolução',
    'Sebenta',
    'Manual',
    'Livro',
  ];
  const years = ['Todos', '2025', '2024', '2023'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 shadow-xl max-h-[85vh] overflow-y-auto subtle-scroll">
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between">
          <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Filtrar materiais
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar filtros"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Categoria
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <CategoryChip
                  key={cat}
                  label={cat}
                  active={selectedCategory === cat}
                  onClick={() => onSelectCategory(cat)}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Universidade
            </p>
            <div className="flex flex-wrap gap-2">
              <CategoryChip
                label="Todas"
                active={selectedUniversityId === 'all'}
                onClick={() => onSelectUniversity('all')}
              />
              {universities.map((u) => (
                <CategoryChip
                  key={u.id}
                  label={u.acronym}
                  active={selectedUniversityId === u.id}
                  onClick={() => onSelectUniversity(u.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Ano letivo
            </p>
            <div className="flex flex-wrap gap-2">
              {years.map((yr) => (
                <CategoryChip
                  key={yr}
                  label={yr}
                  active={selectedYear === yr}
                  onClick={() => onSelectYear(yr)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <SecondaryButton onClick={onReset} className="flex-1">
            Limpar
          </SecondaryButton>
          <PrimaryButton onClick={onClose} className="flex-1">
            Aplicar filtros
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Compact PDF Preview ---------------- */

export function PDFPreview({
  doc,
  onOpenReader,
  onDownload,
}: {
  doc: AcademicDocument;
  onOpenReader: () => void;
  onDownload?: () => void;
}) {
  const firstPage = doc.pdfPages[0];
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A26] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="truncate font-mono">
          Página 1 / {doc.pages} · {doc.fileSize}
        </span>
        {onDownload && (
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1 text-[#0E4D8B] dark:text-[#66A6E6] font-medium cursor-pointer"
          >
            <Download size={13} />
            <span>PDF</span>
          </button>
        )}
      </div>
      <div className="p-5 bg-[#FAFBFD] dark:bg-[#0D1520]">
        <div className="p-4 rounded-lg bg-white dark:bg-[#15202E] border border-slate-200/80 dark:border-slate-700/60 shadow-xs space-y-2.5">
          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
            {doc.universityAcronym} · {doc.facultyName} · {doc.year}
          </p>
          <h4 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
            {firstPage?.heading || doc.title}
          </h4>
          {firstPage?.sections[0] && (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
              {firstPage.sections[0].content}
            </p>
          )}
          {firstPage?.sections[0]?.formula && (
            <div className="py-2 px-3 rounded-md bg-slate-50 dark:bg-slate-800/80 font-mono text-xs text-slate-800 dark:text-slate-200">
              {firstPage.sections[0].formula}
            </div>
          )}
        </div>
        <div className="mt-3">
          <PrimaryButton fullWidth size="sm" onClick={onOpenReader}>
            <BookOpen size={15} />
            <span>Abrir leitor de PDF</span>
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
