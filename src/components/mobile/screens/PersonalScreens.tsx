import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  FolderOpen,
  Moon,
  Palette,
  Plus,
  Settings,
  Sun,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AcademicDocument,
  AppearancePrefs,
  Course,
  MobileScreenId,
  NotificationItem,
  PersonalNote,
  StudentProfileState,
  StudyList,
  University,
} from '../../../data/types';
import {
  DocumentCard,
  EmptyState,
  InputField,
  NotificationCard,
  PrimaryButton,
  SecondaryButton,
} from '../../ui/ReusableKit';

interface PersonalProps {
  screen: MobileScreenId;
  brandName: string;
  setBrandName: (name: string) => void;
  isDark: boolean;
  onToggleDark: (dark: boolean) => void;
  appearance: AppearancePrefs;
  setAppearance: React.Dispatch<React.SetStateAction<AppearancePrefs>>;
  profile: StudentProfileState;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfileState>>;
  universities: University[];
  courses: Course[];
  documents: AcademicDocument[];
  favoriteIds: string[];
  downloadedIds: string[];
  studyLists: StudyList[];
  setStudyLists: React.Dispatch<React.SetStateAction<StudyList[]>>;
  notes: PersonalNote[];
  setNotes: React.Dispatch<React.SetStateAction<PersonalNote[]>>;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onOpenNotification: (n: NotificationItem) => void;
  onOpenDocument: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleDownload: (id: string) => void;
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function PersonalScreens({
  screen,
  brandName,
  setBrandName,
  isDark,
  onToggleDark,
  appearance,
  setAppearance,
  profile,
  setProfile,
  universities,
  courses,
  documents,
  favoriteIds,
  downloadedIds,
  studyLists,
  setStudyLists,
  notes,
  setNotes,
  notifications,
  onMarkAllNotificationsRead,
  onOpenNotification,
  onOpenDocument,
  onToggleFavorite,
  onToggleDownload,
  navigate,
  showToast,
}: PersonalProps) {
  const [newListName, setNewListName] = useState('');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editName, setEditName] = useState(profile.name);
  const [editBio, setEditBio] = useState(profile.bio);
  const [editYear, setEditYear] = useState(profile.year);

  const uni = universities.find((u) => u.id === profile.universityId) || universities[0];
  const course = courses.find((c) => c.id === profile.courseId) || courses[0];

  // 31. Favoritos
  if (screen === 'favorites') {
    const favDocs = documents.filter((d) => favoriteIds.includes(d.id));
    return (
      <div className="p-4 space-y-3">
        {favDocs.length === 0 ? (
          <EmptyState
            title="Ainda sem documentos favoritos"
            description="Guarda provas, sebentas e manuais tocando no ícone de marcador."
            actionLabel="Explorar biblioteca"
            onAction={() => navigate('library')}
          />
        ) : (
          favDocs.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              isFavorite
              onOpen={() => onOpenDocument(doc.id)}
              onToggleFavorite={() => onToggleFavorite(doc.id)}
            />
          ))
        )}
      </div>
    );
  }

  // 32. Histórico de leitura
  if (screen === 'reading-history') {
    const historyDocs = documents.filter((d) => (d.readProgress || 0) > 0);
    return (
      <div className="p-4 space-y-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Continua exatamente da página onde paraste na última sessão de estudo.
        </p>
        {historyDocs.map((doc) => (
          <DocumentCard
            key={doc.id}
            doc={doc}
            isFavorite={favoriteIds.includes(doc.id)}
            onOpen={() => onOpenDocument(doc.id)}
            onToggleFavorite={() => onToggleFavorite(doc.id)}
          />
        ))}
      </div>
    );
  }

  // 33. Downloads
  if (screen === 'downloads') {
    const dlDocs = documents.filter((d) => downloadedIds.includes(d.id));
    return (
      <div className="p-4 space-y-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              Armazenamento offline (demo)
            </span>
            <span className="font-mono text-slate-500 tabular-nums">
              {(dlDocs.length * 3.4).toFixed(1)} MB / 500 MB
            </span>
          </div>
          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0E4D8B] dark:bg-[#4A90D9] rounded-full"
              style={{ width: `${Math.min(100, Math.max(4, dlDocs.length * 8))}%` }}
            />
          </div>
        </div>

        {dlDocs.length === 0 ? (
          <EmptyState
            title="Nenhum PDF guardado offline"
            description="Faz download dos materiais para consultar mesmo sem ligação à internet."
            actionLabel="Abrir biblioteca"
            onAction={() => navigate('library')}
          />
        ) : (
          <div className="space-y-2.5">
            {dlDocs.map((doc) => (
              <div key={doc.id} className="space-y-1.5">
                <DocumentCard
                  doc={doc}
                  compact
                  onOpen={() => onOpenDocument(doc.id)}
                />
                <div className="flex justify-end px-1">
                  <button
                    type="button"
                    onClick={() => onToggleDownload(doc.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    <Trash2 size={12} />
                    <span>Remover cópia offline</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 34. Listas de estudo
  if (screen === 'study-lists') {
    return (
      <div className="p-4 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newListName.trim()) return;
            setStudyLists((prev) => [
              {
                id: `list-${Date.now()}`,
                name: newListName.trim(),
                description: 'Lista personalizada de revisão académica.',
                documentIds: [documents[0].id],
                updatedAt: 'Criada agora',
              },
              ...prev,
            ]);
            setNewListName('');
            showToast('Nova lista de estudo criada.');
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            placeholder="Nome da nova lista..."
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B]"
          />
          <PrimaryButton type="submit" aria-label="Criar lista">
            <Plus size={17} />
          </PrimaryButton>
        </form>

        <div className="space-y-3">
          {studyLists.map((list) => (
            <div
              key={list.id}
              className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6] flex items-center justify-center shrink-0">
                    <FolderOpen size={17} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {list.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {list.documentIds.length} documento{list.documentIds.length === 1 ? '' : 's'} · {list.updatedAt}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {list.description}
              </p>
              <button
                type="button"
                onClick={() => navigate('library')}
                className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
              >
                Abrir documentos da lista
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 35. Notas pessoais
  if (screen === 'personal-notes') {
    return (
      <div className="p-4 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newNoteTitle.trim() || !newNoteContent.trim()) return;
            setNotes((prev) => [
              {
                id: `note-${Date.now()}`,
                title: newNoteTitle.trim(),
                subjectName: 'Nota geral',
                updatedAt: 'Agora mesmo',
                content: newNoteContent.trim(),
              },
              ...prev,
            ]);
            setNewNoteTitle('');
            setNewNoteContent('');
            showToast('Nota pessoal guardada.');
          }}
          className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2.5"
        >
          <p className="text-xs font-semibold text-slate-900 dark:text-white">
            Nova nota rápida
          </p>
          <input
            type="text"
            value={newNoteTitle}
            onChange={(e) => setNewNoteTitle(e.target.value)}
            placeholder="Título da nota"
            className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B]"
          />
          <textarea
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            placeholder="Escreve fórmulas, artigos ou resumos..."
            rows={2}
            className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B] resize-none"
          />
          <PrimaryButton type="submit" size="sm" fullWidth>
            Guardar nota
          </PrimaryButton>
        </form>

        <div className="space-y-2.5">
          {notes.map((n) => (
            <div
              key={n.id}
              className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
                  {n.subjectName} · {n.updatedAt}
                </p>
                <button
                  type="button"
                  aria-label="Apagar nota"
                  onClick={() => {
                    setNotes((prev) => prev.filter((item) => item.id !== n.id));
                    showToast('Nota removida.');
                  }}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {n.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {n.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 36. Perfil do estudante
  if (screen === 'profile') {
    const menuItems = [
      { label: 'Favoritos', meta: `${favoriteIds.length} docs`, icon: <Bookmark size={18} />, target: 'favorites' as MobileScreenId },
      { label: 'Histórico de leitura', meta: 'Retomar páginas', icon: <Clock size={18} />, target: 'reading-history' as MobileScreenId },
      { label: 'Downloads offline', meta: `${downloadedIds.length} PDFs`, icon: <Download size={18} />, target: 'downloads' as MobileScreenId },
      { label: 'Listas de estudo', meta: `${studyLists.length} listas`, icon: <FolderOpen size={18} />, target: 'study-lists' as MobileScreenId },
      { label: 'Notas pessoais', meta: `${notes.length} notas`, icon: <Edit3 size={18} />, target: 'personal-notes' as MobileScreenId },
      { label: 'Comunidade académica', meta: 'Fórum e dicas', icon: <Users size={18} />, target: 'community' as MobileScreenId },
      { label: 'Notificações', meta: `${notifications.filter((n) => !n.read).length} novas`, icon: <Bell size={18} />, target: 'notifications' as MobileScreenId },
      { label: 'Aparência e leitura', meta: isDark ? 'Modo escuro' : 'Modo claro', icon: <Palette size={18} />, target: 'appearance' as MobileScreenId },
      { label: 'Configurações', meta: 'Conta e marca', icon: <Settings size={18} />, target: 'settings' as MobileScreenId },
    ];

    return (
      <div className="p-4 space-y-5 pb-8">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex items-center gap-3.5">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover bg-slate-200 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-display font-bold text-slate-900 dark:text-white truncate">
              {profile.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {course.name} · {uni.acronym} · {profile.year}
            </p>
            <button
              type="button"
              onClick={() => navigate('edit-profile')}
              className="mt-1.5 text-xs font-semibold text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
            >
              Editar perfil
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {menuItems.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => navigate(item.target)}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <span className="text-[#0E4D8B] dark:text-[#66A6E6] shrink-0">
                {item.icon}
              </span>
              <span className="flex-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {item.label}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {item.meta}
              </span>
              <ChevronRight size={16} className="text-slate-400 shrink-0" />
            </button>
          ))}
        </div>

        <SecondaryButton fullWidth onClick={() => navigate('welcome')}>
          Terminar sessão (demo)
        </SecondaryButton>
      </div>
    );
  }

  // 37. Editar perfil
  if (screen === 'edit-profile') {
    return (
      <div className="p-4 space-y-4">
        <div className="flex justify-center py-2">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-full object-cover ring-2 ring-[#0E4D8B]/20"
          />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setProfile((prev) => ({
              ...prev,
              name: editName,
              bio: editBio,
              year: editYear,
            }));
            showToast('Perfil atualizado.');
            navigate('profile');
          }}
          className="space-y-3.5"
        >
          <InputField
            label="Nome completo"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            required
          />
          <InputField
            label="Ano curricular"
            value={editYear}
            onChange={(e) => setEditYear(e.target.value)}
          />
          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Biografia curta
            </span>
            <textarea
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B] resize-none"
            />
          </label>
          <div className="pt-2 space-y-2">
            <PrimaryButton type="submit" fullWidth>
              Guardar alterações
            </PrimaryButton>
            <SecondaryButton
              type="button"
              fullWidth
              onClick={() => navigate('select-university')}
            >
              Alterar universidade e curso
            </SecondaryButton>
          </div>
        </form>
      </div>
    );
  }

  // 38. Notificações
  if (screen === 'notifications') {
    return (
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {notifications.filter((n) => !n.read).length} por ler
          </p>
          <button
            type="button"
            onClick={onMarkAllNotificationsRead}
            className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
          >
            Marcar todas como lidas
          </button>
        </div>
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <NotificationCard
              key={n.id}
              item={n}
              onClick={() => onOpenNotification(n)}
            />
          ))}
        </div>
      </div>
    );
  }

  // 39. Configurações
  if (screen === 'settings') {
    return (
      <div className="p-4 space-y-5">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2.5">
          <InputField
            label="Nome provisório da plataforma"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            helper="Alterável até à definição da marca oficial."
          />
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {[
            {
              title: 'Downloads apenas por Wi-Fi',
              desc: 'Poupa dados móveis ao guardar sebentas grandes.',
              value: appearance.wifiOnlyDownloads,
              toggle: () =>
                setAppearance((p) => ({
                  ...p,
                  wifiOnlyDownloads: !p.wifiOnlyDownloads,
                })),
            },
            {
              title: 'Lembretes de simulados',
              desc: 'Notificação semanal para manter ritmo de preparação.',
              value: appearance.examReminders,
              toggle: () =>
                setAppearance((p) => ({ ...p, examReminders: !p.examReminders })),
            },
          ].map((row) => (
            <div key={row.title} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {row.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {row.desc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={row.value}
                onClick={row.toggle}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  row.value ? 'bg-[#0E4D8B] dark:bg-[#4A90D9]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    row.value ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('appearance')}
          className="w-full p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-medium cursor-pointer"
        >
          <span>Preferências de aparência</span>
          <ChevronRight size={17} className="text-slate-400" />
        </button>
      </div>
    );
  }

  // 40. Preferências de aparência
  return (
    <div className="p-4 space-y-5">
      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Tema da interface
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onToggleDark(false)}
            className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer ${
              !isDark
                ? 'bg-[#EFF6FC] border-[#0E4D8B] text-[#0E4D8B]'
                : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sun size={20} />
            <span className="text-xs font-semibold">Modo claro</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleDark(true)}
            className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer ${
              isDark
                ? 'bg-[#13253A] border-[#4A90D9] text-[#66A6E6]'
                : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Moon size={20} />
            <span className="text-xs font-semibold">Modo escuro</span>
          </button>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Tom de fundo do leitor PDF
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'claro', label: 'Papel', swatch: 'bg-white border-slate-300' },
            { id: 'sepia', label: 'Sépia', swatch: 'bg-[#F5EFE0] border-amber-300' },
            { id: 'noite', label: 'Noite', swatch: 'bg-[#141E2B] border-slate-600' },
          ].map((tone) => (
            <button
              key={tone.id}
              type="button"
              onClick={() => {
                setAppearance((p) => ({
                  ...p,
                  readingTone: tone.id as AppearancePrefs['readingTone'],
                }));
                showToast(`Tom de leitura alterado para ${tone.label}.`);
              }}
              className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer ${
                appearance.readingTone === tone.id
                  ? 'border-[#0E4D8B] dark:border-[#4A90D9] bg-slate-50 dark:bg-[#13253A]'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A26]'
              }`}
            >
              <span className={`w-7 h-7 rounded-full border ${tone.swatch}`} />
              <span className="text-xs font-medium">{tone.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Tamanho do texto de leitura
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {(['pequeno', 'padrao', 'grande'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() =>
                setAppearance((p) => ({ ...p, fontScale: sz }))
              }
              className={`py-2.5 rounded-xl border text-xs font-medium cursor-pointer capitalize ${
                appearance.fontScale === sz
                  ? 'bg-[#0E4D8B] text-white border-[#0E4D8B] dark:bg-[#2F75BA]'
                  : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {sz === 'padrao' ? 'Padrão' : sz}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
