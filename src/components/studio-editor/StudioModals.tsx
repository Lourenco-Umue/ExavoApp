import React, { useState } from 'react';
import {
  BookOpen,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import {
  DocumentCategory,
  University,
} from '../../data/types';
import {
  EditorProject,
  EditorRole,
  PAGE_PRESETS,
  PagePresetId,
} from '../../data/editorTypes';
import { PageThumbnail } from './ElementRenderer';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  project: EditorProject;
  onExport: (opts: {
    format: 'png' | 'jpg' | 'svg' | 'pdf';
    scope: 'current' | 'all';
    pdfMode: 'original' | 'a4-portrait' | 'a4-landscape';
    scale: number;
  }) => Promise<void>;
}

export function ExportModal({ open, onClose, project, onExport }: ExportModalProps) {
  const [format, setFormat] = useState<'png' | 'jpg' | 'svg' | 'pdf'>('pdf');
  const [scope, setScope] = useState<'current' | 'all'>(project.pages.length > 1 ? 'all' : 'current');
  const [pdfMode, setPdfMode] = useState<'original' | 'a4-portrait' | 'a4-landscape'>('a4-portrait');
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleRun = async () => {
    setBusy(true);
    try {
      await onExport({ format, scope, pdfMode, scale });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Exportar Projecto
            </h2>
            <p className="text-xs text-slate-500">{project.title}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <span className="font-medium text-slate-600 dark:text-slate-300">Formato do ficheiro</span>
            <div className="grid grid-cols-4 gap-2">
              {(['png', 'jpg', 'svg', 'pdf'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`h-10 rounded-xl border font-semibold uppercase cursor-pointer ${
                    format === fmt
                      ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {format === 'pdf' && (
            <>
              <div className="space-y-1.5">
                <span className="font-medium text-slate-600 dark:text-slate-300">Páginas a incluir</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setScope('current')}
                    className={`h-9 rounded-lg border font-medium cursor-pointer ${scope === 'current' ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] text-[#0E4D8B] dark:text-[#66A6E6]' : 'border-slate-200 dark:border-slate-700'}`}
                  >
                    Página actual
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('all')}
                    className={`h-9 rounded-lg border font-medium cursor-pointer ${scope === 'all' ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] text-[#0E4D8B] dark:text-[#66A6E6]' : 'border-slate-200 dark:border-slate-700'}`}
                  >
                    Todas ({project.pages.length})
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-medium text-slate-600 dark:text-slate-300">Tamanho do documento PDF</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'a4-portrait' as const, label: 'A4 Vertical' },
                    { id: 'a4-landscape' as const, label: 'A4 Horizontal' },
                    { id: 'original' as const, label: 'Original' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPdfMode(m.id)}
                      className={`h-9 rounded-lg border font-medium cursor-pointer ${pdfMode === m.id ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] text-[#0E4D8B] dark:text-[#66A6E6]' : 'border-slate-200 dark:border-slate-700'}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {(format === 'png' || format === 'jpg' || format === 'pdf') && (
            <div className="space-y-1.5">
              <span className="font-medium text-slate-600 dark:text-slate-300">Resolução de exportação</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { s: 1, label: 'Padrão (1×)' },
                  { s: 2, label: 'Alta (2×)' },
                  { s: 3, label: 'Impressão (3×)' },
                ].map((opt) => (
                  <button
                    key={opt.s}
                    type="button"
                    onClick={() => setScale(opt.s)}
                    className={`h-9 rounded-lg border font-medium cursor-pointer ${scale === opt.s ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] text-[#0E4D8B] dark:text-[#66A6E6]' : 'border-slate-200 dark:border-slate-700'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {format === 'svg' && (
            <p className="text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
              Exportação vectorial sem perda de qualidade, compatível com Illustrator, Inkscape e navegadores.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleRun}
            className="flex-1 h-10 rounded-xl bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            <span>{busy ? 'A exportar...' : `Transferir ${format.toUpperCase()}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProjectsModalProps {
  open: boolean;
  onClose: () => void;
  projects: EditorProject[];
  activeProjectId: string;
  onOpenProject: (p: EditorProject) => void;
  onCreateBlank: (preset: PagePresetId, title: string) => void;
  onDuplicateProject: (p: EditorProject) => void;
  onDeleteProject: (id: string) => void;
}

export function ProjectsModal({
  open,
  onClose,
  projects,
  activeProjectId,
  onOpenProject,
  onCreateBlank,
  onDuplicateProject,
  onDeleteProject,
}: ProjectsModalProps) {
  const [newTitle, setNewTitle] = useState('Novo Trabalho Académico');
  const [newPreset, setNewPreset] = useState<PagePresetId>('a4-portrait');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen size={18} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Meus Projectos Guardados (IndexedDB)
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto subtle-scroll space-y-5">
          {/* Create new blank project */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCreateBlank(newPreset, newTitle.trim() || 'Novo Material');
              onClose();
            }}
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-[1fr_170px_auto] gap-2 items-end"
          >
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">Novo projecto em branco</span>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">Formato</span>
              <select
                value={newPreset}
                onChange={(e) => setNewPreset(e.target.value as PagePresetId)}
                className="w-full h-9 px-2 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs"
              >
                {PAGE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FilePlus2 size={14} /> Criar
            </button>
          </form>

          {/* Saved projects list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {projects.map((p) => {
              const active = p.id === activeProjectId;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border overflow-hidden ${active ? 'border-[#0E4D8B] ring-1 ring-[#0E4D8B]/30' : 'border-slate-200 dark:border-slate-700'}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onOpenProject(p);
                      onClose();
                    }}
                    className="w-full aspect-[16/10] bg-slate-100 dark:bg-slate-900 p-2 flex items-center justify-center cursor-pointer"
                  >
                    <div className="w-full h-full rounded overflow-hidden shadow-xs bg-white">
                      {p.pages[0] && <PageThumbnail page={p.pages[0]} idPrefix={`pm-${p.id}`} />}
                    </div>
                  </button>
                  <div className="p-3 flex items-center justify-between gap-2 bg-white dark:bg-[#111A26]">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                      <p className="text-[10px] text-slate-500">
                        {p.pages.length} {p.pages.length > 1 ? 'págs.' : 'pág.'} · {p.ownerRole === 'professor' ? 'Professor' : 'Estudante'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDuplicateProject(p)}
                        title="Duplicar"
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        <Copy size={13} />
                      </button>
                      {projects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteProject(p.id)}
                          title="Eliminar"
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  project: EditorProject;
  role: EditorRole;
  universities: University[];
  onPublish: (data: {
    title: string;
    category: DocumentCategory;
    universityId: string;
    subjectName: string;
    description: string;
  }) => void;
}

export function PublishLibraryModal({
  open,
  onClose,
  project,
  role,
  universities,
  onPublish,
}: PublishModalProps) {
  const [title, setTitle] = useState(project.title);
  const [category, setCategory] = useState<DocumentCategory>(role === 'professor' ? 'Sebenta' : 'Resolução');
  const [universityId, setUniversityId] = useState(universities[0]?.id || 'uan');
  const [subjectName, setSubjectName] = useState(project.subjectTag || 'Geral');
  const [description, setDescription] = useState('Material visual criado directamente no Estúdio Gráfico da plataforma.');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onPublish({
            title: title.trim() || project.title,
            category,
            universityId,
            subjectName: subjectName.trim() || 'Geral',
            description,
          });
          onClose();
        }}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 shadow-2xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen size={17} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Guardar na Biblioteca
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          {role === 'professor'
            ? 'Como Professor, este material será publicado directamente como Aprovado na Biblioteca Académica.'
            : 'Como Estudante, este material será enviado para a fila de Aprovações do painel administrativo.'}
        </p>

        <label className="block space-y-1">
          <span className="font-medium text-slate-600 dark:text-slate-300">Título do material</span>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1">
            <span className="font-medium text-slate-600 dark:text-slate-300">Categoria</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)} className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <option value="Sebenta">Sebenta</option>
              <option value="Manual">Manual</option>
              <option value="Resolução">Resolução</option>
              <option value="Prova Anterior">Prova Anterior</option>
              <option value="Exame de Admissão">Exame de Admissão</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="font-medium text-slate-600 dark:text-slate-300">Universidade</span>
            <select value={universityId} onChange={(e) => setUniversityId(e.target.value)} className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              {universities.map((u) => (
                <option key={u.id} value={u.id}>{u.acronym}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="font-medium text-slate-600 dark:text-slate-300">Disciplina</span>
          <input value={subjectName} onChange={(e) => setSubjectName(e.target.value)} className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
        </label>

        <label className="block space-y-1">
          <span className="font-medium text-slate-600 dark:text-slate-300">Descrição breve</span>
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button type="button" onClick={onClose} className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 font-medium cursor-pointer">
            Cancelar
          </button>
          <button type="submit" className="flex-1 h-10 rounded-xl bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white font-semibold cursor-pointer">
            {role === 'professor' ? 'Publicar agora' : 'Enviar para aprovação'}
          </button>
        </div>
      </form>
    </div>
  );
}
