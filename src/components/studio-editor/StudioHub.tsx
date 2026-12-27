import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Copy,
  Flag,
  Globe,
  Heart,
  Link2,
  Lock,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { University } from '../../data/types';
import {
  EDITOR_TEMPLATES,
  cloneTemplateToProject,
  createBlankProject,
} from '../../data/editorTemplates';
import type { EditorPage, EditorProject, EditorRole, EditorTemplate, PagePresetId } from '../../data/editorTypes';
import { authFetch } from '../../lib/firebase';
import { GraphicStudio, type StudioCloudMeta } from './GraphicStudio';

export interface CloudDesignItem {
  id: number;
  slug: string;
  shareToken?: string;
  userId: number | null;
  authorName: string;
  title: string;
  category: 'pre-universitario' | 'universitario' | 'criacao-livre' | string;
  templateKey: string;
  description: string;
  preset: string;
  width: number;
  height: number;
  privacy: 'private' | 'public' | 'unlisted';
  allowDuplicate: boolean;
  previewBg: string;
  previewAccent: string;
  likesCount: number;
  favoritesCount: number;
  createdAt: string;
  updatedAt: string;
  pages?: EditorPage[];
}

interface StudioHubProps {
  signedIn: boolean;
  defaultAuthorName: string;
  defaultRole: EditorRole;
  universities: University[];
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onPublishDocument: (doc: import('../../data/types').AcademicDocument) => void;
  showToast: (msg: string) => void;
}

const CATEGORY_TABS = [
  { id: 'todos', label: 'Todos' },
  { id: 'pre-universitario', label: 'Pré-Universitário' },
  { id: 'universitario', label: 'Universitário' },
  { id: 'criacao-livre', label: 'Criação Livre' },
] as const;

function mapTemplateGroup(tpl: EditorTemplate): 'pre-universitario' | 'universitario' | 'criacao-livre' {
  if (tpl.id.includes('mapa-mental') || tpl.id.includes('resumo') || tpl.id.includes('ficha') || tpl.id.includes('horario')) {
    return 'pre-universitario';
  }
  if (tpl.id.includes('capa') || tpl.id.includes('apresentacao') || tpl.id.includes('tcc') || tpl.id.includes('investigacao') || tpl.id.includes('certificado')) {
    return 'universitario';
  }
  return 'criacao-livre';
}

const PRIVACY_LABEL: Record<string, string> = {
  private: 'Privado',
  unlisted: 'Por ligação',
  public: 'Público',
};

export function StudioHub({
  signedIn,
  defaultAuthorName,
  defaultRole,
  universities,
  onOpenAuth,
  onPublishDocument,
  showToast,
}: StudioHubProps) {
  const [editorActive, setEditorActive] = useState(false);
  const [activeProject, setActiveProject] = useState<EditorProject | null>(null);
  const [activeCloudMeta, setActiveCloudMeta] = useState<StudioCloudMeta | null>(null);

  const [hubTab, setHubTab] = useState<'modelos' | 'meus' | 'galeria'>('modelos');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('todos');

  const [publicDesigns, setPublicDesigns] = useState<CloudDesignItem[]>([]);
  const [myDesigns, setMyDesigns] = useState<CloudDesignItem[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [reportTarget, setReportTarget] = useState<CloudDesignItem | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadPublicDesigns = async () => {
    setLoadingGallery(true);
    try {
      const res = await fetch('/api/designs/public');
      if (res.ok) {
        const data = (await res.json()) as { designs?: CloudDesignItem[] };
        setPublicDesigns(Array.isArray(data.designs) ? data.designs : []);
      }
    } finally {
      setLoadingGallery(false);
    }
  };

  const loadMyDesigns = async () => {
    if (!signedIn) {
      setMyDesigns([]);
      return;
    }
    try {
      const res = await authFetch('/api/me/designs');
      if (res.ok) {
        const data = (await res.json()) as { designs?: CloudDesignItem[] };
        setMyDesigns(Array.isArray(data.designs) ? data.designs : []);
      }
    } catch {
      // Quietly handle if token refreshes
    }
  };

  useEffect(() => {
    void loadPublicDesigns();
  }, []);

  useEffect(() => {
    void loadMyDesigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn]);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EDITOR_TEMPLATES.filter((t) => {
      const grp = mapTemplateGroup(t);
      if (category !== 'todos' && grp !== category) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const filteredGallery = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicDesigns.filter((d) => {
      if (category !== 'todos' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.authorName.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
      );
    });
  }, [publicDesigns, search, category]);

  const openBlank = (preset: PagePresetId, title: string, cat: string) => {
    const dims = preset === 'slide-16-9' ? { w: 1280, h: 720 } : { w: 794, h: 1123 };
    const proj = createBlankProject(title, preset, dims.w, dims.h, defaultRole);
    setActiveProject(proj);
    setActiveCloudMeta({ privacy: 'private', allowDuplicate: true, category: cat });
    setEditorActive(true);
  };

  const openTemplate = (tpl: EditorTemplate) => {
    const proj = cloneTemplateToProject(tpl, defaultRole, tpl.category);
    setActiveProject(proj);
    setActiveCloudMeta({ privacy: 'private', allowDuplicate: true, category: mapTemplateGroup(tpl) });
    setEditorActive(true);
  };

  const openCloudDesign = (item: CloudDesignItem, editable = true) => {
    let proj: EditorProject;
    if (Array.isArray(item.pages) && item.pages.length > 0) {
      proj = {
        id: item.slug,
        title: item.title,
        category: 'Estudo',
        subjectTag: item.category,
        ownerRole: defaultRole,
        preset: (item.preset as PagePresetId) || 'a4-portrait',
        activePageId: item.pages[0].id,
        pages: item.pages,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      };
    } else {
      const matched = EDITOR_TEMPLATES.find((t) => t.id === item.templateKey) ?? EDITOR_TEMPLATES[0];
      proj = cloneTemplateToProject(matched, defaultRole, matched.category);
      proj.title = item.title;
    }

    setActiveProject(proj);
    setActiveCloudMeta({
      slug: editable && signedIn ? item.slug : undefined,
      privacy: item.privacy,
      allowDuplicate: item.allowDuplicate,
      category: item.category,
    });
    setEditorActive(true);
  };

  const handleSaveToCloud = async (project: EditorProject, meta: StudioCloudMeta) => {
    if (!signedIn) {
      showToast('Inicie sessão para guardar o seu design na nuvem.');
      onOpenAuth('login');
      return null;
    }
    const payload = {
      title: project.title,
      category: meta.category,
      privacy: meta.privacy,
      allowDuplicate: meta.allowDuplicate,
      preset: project.preset,
      width: project.pages[0]?.width ?? 794,
      height: project.pages[0]?.height ?? 1123,
      pages: project.pages,
      previewBg: project.pages[0]?.backgroundColor || '#0E4D8B',
    };

    const res = meta.slug
      ? await authFetch(`/api/designs/${encodeURIComponent(meta.slug)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      : await authFetch('/api/designs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

    if (!res.ok) {
      showToast('Não foi possível guardar o design na nuvem.');
      return null;
    }

    const data = (await res.json()) as { design: CloudDesignItem };
    showToast(
      meta.privacy === 'public'
        ? 'Design publicado na galeria pública.'
        : meta.privacy === 'unlisted'
        ? 'Design guardado com partilha por ligação.'
        : 'Design guardado de forma privada na sua conta.'
    );
    void loadMyDesigns();
    void loadPublicDesigns();
    return { slug: data.design.slug, shareToken: data.design.shareToken };
  };

  const handleToggleLike = async (slug: string) => {
    if (!signedIn) {
      onOpenAuth('login');
      return;
    }
    const res = await authFetch(`/api/designs/${encodeURIComponent(slug)}/like`, { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as { likesCount: number };
      setPublicDesigns((prev) =>
        prev.map((d) => (d.slug === slug ? { ...d, likesCount: data.likesCount } : d))
      );
    }
  };

  const handleToggleFav = async (slug: string) => {
    if (!signedIn) {
      onOpenAuth('login');
      return;
    }
    const res = await authFetch(`/api/designs/${encodeURIComponent(slug)}/favorite`, { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as { favoritesCount: number; favorited: boolean };
      setPublicDesigns((prev) =>
        prev.map((d) => (d.slug === slug ? { ...d, favoritesCount: data.favoritesCount } : d))
      );
      showToast(data.favorited ? 'Guardado nos favoritos.' : 'Removido dos favoritos.');
    }
  };

  const handleDuplicate = async (item: CloudDesignItem) => {
    if (!signedIn) {
      showToast('Inicie sessão para duplicar este modelo para a sua conta.');
      onOpenAuth('login');
      return;
    }
    const res = await authFetch(`/api/designs/${encodeURIComponent(item.slug)}/duplicate`, {
      method: 'POST',
    });
    if (res.status === 403) {
      showToast('Este design não permite duplicação.');
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { design: CloudDesignItem };
      showToast('Cópia privada criada na sua conta.');
      void loadMyDesigns();
      openCloudDesign(data.design, true);
    }
  };

  const handleDeleteDesign = async (slug: string) => {
    const res = await authFetch(`/api/designs/${encodeURIComponent(slug)}`, { method: 'DELETE' });
    if (res.ok) {
      setMyDesigns((prev) => prev.filter((d) => d.slug !== slug));
      showToast('Design eliminado.');
      void loadPublicDesigns();
    }
  };

  const handleChangePrivacy = async (slug: string, privacy: 'private' | 'public' | 'unlisted') => {
    const res = await authFetch(`/api/designs/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify({ privacy }),
    });
    if (res.ok) {
      setMyDesigns((prev) => prev.map((d) => (d.slug === slug ? { ...d, privacy } : d)));
      void loadPublicDesigns();
      showToast(`Privacidade alterada para: ${PRIVACY_LABEL[privacy]}.`);
    }
  };

  const handleCopyShareLink = (token?: string) => {
    if (!token) {
      showToast('Defina a privacidade como "Por ligação" ou "Público" para partilhar.');
      return;
    }
    const url = `${window.location.origin}/?design=${encodeURIComponent(token)}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url);
    }
    showToast('Ligação de partilha copiada.');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget || !reportReason.trim()) return;
    const res = await authFetch(`/api/designs/${encodeURIComponent(reportTarget.slug)}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason: reportReason.trim() }),
    });
    if (res.ok) {
      showToast('Denúncia enviada para moderação.');
      setReportTarget(null);
      setReportReason('');
    }
  };

  if (editorActive) {
    return (
      <GraphicStudio
        universities={universities}
        defaultAuthorName={defaultAuthorName}
        defaultRole={defaultRole}
        initialProject={activeProject}
        cloudMeta={activeCloudMeta}
        onBackToHub={() => {
          setEditorActive(false);
          void loadMyDesigns();
          void loadPublicDesigns();
        }}
        onSaveToCloud={handleSaveToCloud}
        onPublishDocument={onPublishDocument}
        showToast={showToast}
      />
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Premium Minimal Studio Hero */}
      <section className="rounded-3xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0E4D8B] dark:text-[#7AB8F5]">
            <Sparkles size={14} />
            <span>Estúdio Gráfico Académico</span>
          </p>
          <h1 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            Crie capas, mapas mentais, slides e cartazes directamente no navegador
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Editor visual interactivo com texto, formas, tabelas, gráficos, desenho livre, camadas e exportação real em PNG, JPG, SVG e PDF (A4).
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openBlank('a4-portrait', 'Novo Documento A4', 'universitario')}
            className="h-11 px-5 rounded-xl bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus size={16} />
            <span>Criar novo design</span>
          </button>
          <button
            type="button"
            onClick={() => openBlank('slide-16-9', 'Apresentação Académica', 'universitario')}
            className="h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            Novo Slide 16:9
          </button>
        </div>
      </section>

      {/* Hub Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'modelos' as const, label: `Modelos (${EDITOR_TEMPLATES.length})` },
            { id: 'galeria' as const, label: `Galeria Pública (${publicDesigns.length})` },
            { id: 'meus' as const, label: `Os Meus Designs (${myDesigns.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setHubTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                hubTab === tab.id
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar modelos ou criações..."
              className="h-9 w-full sm:w-60 pl-8 pr-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#0E4D8B]"
            />
          </div>
          {hubTab !== 'meus' && (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 px-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs"
            >
              {CATEGORY_TABS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Templates Grid */}
      {hubTab === 'modelos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => openTemplate(tpl)}
              className="group text-left rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B]/50 overflow-hidden transition-all cursor-pointer flex flex-col"
            >
              <div
                className="h-36 p-5 flex flex-col justify-between relative"
                style={{ backgroundColor: tpl.pages[0]?.backgroundColor || '#0E4D8B' }}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/85 text-slate-900 w-fit">
                  {tpl.category}
                </span>
                <div className="space-y-1">
                  <div className="h-2 w-24 rounded-full bg-slate-900/20" />
                  <div className="h-2 w-16 rounded-full bg-slate-900/15" />
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col gap-1.5">
                <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white group-hover:text-[#0E4D8B] dark:group-hover:text-[#7AB8F5] transition-colors">
                  {tpl.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 flex-1">
                  {tpl.description}
                </p>
                <p className="text-[11px] font-mono text-slate-400 pt-2">
                  {tpl.pages.length} {tpl.pages.length === 1 ? 'página' : 'páginas'} · Editar agora
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Public Community Gallery */}
      {hubTab === 'galeria' && (
        loadingGallery ? (
          <div className="py-12 text-center text-xs text-slate-500">A carregar galeria pública...</div>
        ) : filteredGallery.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-xs text-slate-500">
            Nenhuma criação pública corresponde à pesquisa.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredGallery.map((d) => (
              <div
                key={d.slug}
                className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => openCloudDesign(d, false)}
                  className="h-36 p-5 flex flex-col justify-between text-left cursor-pointer"
                  style={{ backgroundColor: d.previewBg || '#0E4D8B' }}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/90 text-slate-900 w-fit">
                    {CATEGORY_TABS.find((c) => c.id === d.category)?.label || d.category}
                  </span>
                  <div className="h-1.5 w-16 rounded-full" style={{ backgroundColor: d.previewAccent || '#D97706' }} />
                </button>
                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div className="space-y-1 flex-1">
                    <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                      {d.title}
                    </h2>
                    <p className="text-xs text-slate-500">por {d.authorName}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 pt-1">
                      {d.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(d.slug)}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                      >
                        <Heart size={14} />
                        <span>{d.likesCount}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFav(d.slug)}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-amber-500 cursor-pointer"
                      >
                        <Bookmark size={14} />
                        <span>{d.favoritesCount}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(d.shareToken)}
                        className="text-slate-400 hover:text-[#0E4D8B] cursor-pointer"
                        title="Copiar ligação de partilha"
                      >
                        <Link2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!signedIn) {
                            onOpenAuth('login');
                            return;
                          }
                          setReportTarget(d);
                        }}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Denunciar conteúdo"
                      >
                        <Flag size={13} />
                      </button>
                    </div>
                    {d.allowDuplicate && (
                      <button
                        type="button"
                        onClick={() => handleDuplicate(d)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFF6FC] dark:bg-[#142840] text-[#0E4D8B] dark:text-[#7AB8F5] text-[11px] font-semibold cursor-pointer"
                      >
                        <Copy size={12} />
                        <span>Duplicar</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* User's Private/Cloud Designs */}
      {hubTab === 'meus' && (
        !signedIn ? (
          <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Inicie sessão para guardar os seus designs na nuvem, definir privacidade e partilhar por ligação.
            </p>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 rounded-xl bg-[#0E4D8B] text-white text-xs font-semibold cursor-pointer"
            >
              Entrar ou criar conta
            </button>
          </div>
        ) : myDesigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
            <p className="text-xs text-slate-500">Ainda não guardou nenhum design na sua conta.</p>
            <button
              type="button"
              onClick={() => openBlank('a4-portrait', 'O Meu Primeiro Design', 'universitario')}
              className="px-4 py-2 rounded-xl bg-[#0E4D8B] text-white text-xs font-semibold cursor-pointer"
            >
              Criar primeiro design
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {myDesigns.map((d) => (
              <div
                key={d.slug}
                className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-sm font-display font-bold truncate">{d.title}</h2>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      {d.privacy === 'public' ? <Globe size={11} /> : d.privacy === 'unlisted' ? <Link2 size={11} /> : <Lock size={11} />}
                      <span>{PRIVACY_LABEL[d.privacy] || 'Privado'}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDesign(d.slug)}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    aria-label="Eliminar design"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => openCloudDesign(d, true)}
                    className="px-3 py-1.5 rounded-lg bg-[#0E4D8B] text-white text-xs font-medium cursor-pointer"
                  >
                    Editar
                  </button>
                  <select
                    value={d.privacy}
                    onChange={(e) => handleChangePrivacy(d.slug, e.target.value as 'private' | 'public' | 'unlisted')}
                    className="h-7 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px]"
                  >
                    <option value="private">Privado</option>
                    <option value="unlisted">Por ligação</option>
                    <option value="public">Público</option>
                  </select>
                  {d.privacy !== 'private' && (
                    <button
                      type="button"
                      onClick={() => handleCopyShareLink(d.shareToken)}
                      className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Link2 size={11} />
                      <span>Copiar link</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <h2 className="text-base font-display font-bold">Denunciar publicação</h2>
            <p className="text-xs text-slate-500">Design: {reportTarget.title}</p>
            <textarea
              required
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Descreva o motivo da denúncia..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Enviar denúncia
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
