import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Copy,
  Download,
  FolderOpen,
  Hand,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Loader2,
  Maximize2,
  MousePointer2,
  PanelRight,
  PenTool,
  Plus,
  Redo2,
  Shapes,
  Sparkles,
  Table as TableIcon,
  Trash2,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  AcademicDocument,
  DocumentCategory,
  University,
} from '../../data/types';
import {
  ActiveCanvasTool,
  ChartElement,
  ChartKind,
  ConnectorElement,
  DEFAULT_IMAGE_CROP,
  DEFAULT_IMAGE_FILTERS,
  EditorElement,
  EditorPage,
  EditorProject,
  EditorRole,
  EditorTemplate,
  IconElement,
  ImageElement,
  PAGE_PRESETS,
  PagePresetId,
  ShapeElement,
  ShapeKind,
  StudioToolTab,
  TableElement,
  TextElement,
  uid,
} from '../../data/editorTypes';
import {
  EDITOR_TEMPLATES,
  cloneTemplateToProject,
  createBlankProject,
} from '../../data/editorTemplates';
import { deleteProject, listProjects, saveProject } from '../../services/editorStorage';
import {
  downloadPageImage,
  downloadPagesPdf,
  downloadPageSvg,
} from '../../services/editorExport';
import { EditorCanvas } from './EditorCanvas';
import { PageThumbnail } from './ElementRenderer';
import { ToolDrawer } from './ToolDrawer';
import { PropertiesPanel } from './PropertiesPanel';
import {
  ExportModal,
  ProjectsModal,
  PublishLibraryModal,
} from './StudioModals';

export interface StudioCloudMeta {
  slug?: string;
  privacy: 'private' | 'public' | 'unlisted';
  allowDuplicate: boolean;
  category: string;
}

interface GraphicStudioProps {
  universities: University[];
  defaultAuthorName: string;
  defaultRole?: EditorRole;
  initialProject?: EditorProject | null;
  cloudMeta?: StudioCloudMeta | null;
  onBackToHub?: () => void;
  onSaveToCloud?: (
    project: EditorProject,
    meta: StudioCloudMeta
  ) => Promise<{ slug: string; shareToken?: string } | null>;
  onPublishDocument: (doc: AcademicDocument) => void;
  showToast: (msg: string) => void;
}

const RAIL_ITEMS: { id: StudioToolTab; label: string; icon: React.ReactNode }[] = [
  { id: 'templates', label: 'Modelos', icon: <LayoutTemplate size={18} /> },
  { id: 'text', label: 'Texto', icon: <Type size={18} /> },
  { id: 'elements', label: 'Elementos', icon: <Shapes size={18} /> },
  { id: 'tables', label: 'Tabelas', icon: <TableIcon size={18} /> },
  { id: 'charts', label: 'Gráficos', icon: <BarChart3 size={18} /> },
  { id: 'icons', label: 'Ícones', icon: <Sparkles size={18} /> },
  { id: 'images', label: 'Imagens', icon: <ImageIcon size={18} /> },
  { id: 'draw', label: 'Desenho', icon: <PenTool size={18} /> },
  { id: 'layers', label: 'Camadas', icon: <Layers size={18} /> },
];

function clonePages(pages: EditorPage[]): EditorPage[] {
  return JSON.parse(JSON.stringify(pages)) as EditorPage[];
}

export function GraphicStudio({
  universities,
  defaultAuthorName,
  defaultRole = 'estudante',
  initialProject,
  cloudMeta,
  onBackToHub,
  onSaveToCloud,
  onPublishDocument,
  showToast,
}: GraphicStudioProps) {
  const [projects, setProjects] = useState<EditorProject[]>([]);
  const [project, setProject] = useState<EditorProject>(() =>
    initialProject ?? cloneTemplateToProject(EDITOR_TEMPLATES[0], defaultRole, 'Algoritmos')
  );
  const [loaded, setLoaded] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('saved');
  const [cloudSlug, setCloudSlug] = useState<string | undefined>(cloudMeta?.slug);
  const [cloudPrivacy, setCloudPrivacy] = useState<'private' | 'public' | 'unlisted'>(
    cloudMeta?.privacy ?? 'private'
  );
  const [cloudSaving, setCloudSaving] = useState(false);

  const [role, setRole] = useState<EditorRole>(defaultRole);
  const [toolTab, setToolTab] = useState<StudioToolTab>('templates');
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(true);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(true);
  const [mobileSheet, setMobileSheet] = useState<'none' | 'tools' | 'props'>('none');

  const [activeTool, setActiveTool] = useState<ActiveCanvasTool>('select');
  const [brushColor, setBrushColor] = useState('#0E4D8B');
  const [brushWidth, setBrushWidth] = useState(4);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [zoom, setZoom] = useState(0.58);
  const [showGrid, setShowGrid] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);

  const [history, setHistory] = useState<EditorPage[][]>([]);
  const [future, setFuture] = useState<EditorPage[][]>([]);
  const clipboardRef = useRef<EditorElement[]>([]);

  const [exportOpen, setExportOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);

  // Sync external role changes (e.g. opened from Admin vs Mobile)
  useEffect(() => {
    setRole(defaultRole);
  }, [defaultRole]);

  // Initial load from IndexedDB (respects explicit initialProject when opened from Studio Hub)
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await listProjects();
      if (!active) return;
      setProjects(saved);
      if (initialProject) {
        setProject(initialProject);
        setZoom(computeFitZoom(initialProject.pages[0]));
      } else if (saved.length > 0) {
        setProject(saved[0]);
        setZoom(computeFitZoom(saved[0].pages[0]));
      } else {
        const starter = cloneTemplateToProject(EDITOR_TEMPLATES[0], defaultRole, 'Algoritmos');
        setProjects([starter]);
        setProject(starter);
        setZoom(computeFitZoom(starter.pages[0]));
        await saveProject(starter);
      }
      setLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, [initialProject]);

  // Debounced auto-save to IndexedDB
  const saveTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded) return;
    setSaveState('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      const updated: EditorProject = { ...project, updatedAt: new Date().toISOString() };
      await saveProject(updated);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === updated.id);
        return exists
          ? prev.map((p) => (p.id === updated.id ? updated : p))
          : [updated, ...prev];
      });
      setSaveState('saved');
    }, 600);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [project, loaded]);

  const computeFitZoom = (pg?: EditorPage) => {
    if (!pg) return 0.6;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    const availW = typeof window !== 'undefined' ? window.innerWidth - (isMobile ? 48 : 660) : 720;
    const availH = typeof window !== 'undefined' ? window.innerHeight - (isMobile ? 250 : 250) : 600;
    const ratio = Math.min(availW / pg.width, availH / pg.height, 1);
    return Math.max(0.24, Math.min(1.2, Number(ratio.toFixed(2))));
  };

  const activePageIndex = Math.max(
    0,
    project.pages.findIndex((p) => p.id === project.activePageId)
  );
  const activePage = project.pages[activePageIndex] || project.pages[0];

  const selectedElements = useMemo(
    () => activePage.elements.filter((el) => selectedIds.includes(el.id)),
    [activePage.elements, selectedIds]
  );

  // History helpers
  const pushHistorySnapshot = useCallback((pagesSnap: EditorPage[]) => {
    setHistory((prev) => [...prev.slice(-39), clonePages(pagesSnap)]);
    setFuture([]);
  }, []);

  const commitHistory = useCallback(() => {
    pushHistorySnapshot(project.pages);
  }, [project.pages, pushHistorySnapshot]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFuture((prev) => [clonePages(project.pages), ...prev.slice(0, 39)]);
    setProject((prev) => {
      const keepActive = previous.some((p) => p.id === prev.activePageId)
        ? prev.activePageId
        : previous[0]?.id || prev.activePageId;
      return { ...prev, pages: previous, activePageId: keepActive };
    });
    setSelectedIds([]);
  }, [history, project.pages]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setHistory((prev) => [...prev.slice(-39), clonePages(project.pages)]);
    setProject((prev) => {
      const keepActive = next.some((p) => p.id === prev.activePageId)
        ? prev.activePageId
        : next[0]?.id || prev.activePageId;
      return { ...prev, pages: next, activePageId: keepActive };
    });
    setSelectedIds([]);
  }, [future, project.pages]);

  const updateActivePageElements = useCallback(
    (updater: (els: EditorElement[]) => EditorElement[], recordHistory = true) => {
      setProject((prev) => {
        if (recordHistory) {
          pushHistorySnapshot(prev.pages);
        }
        return {
          ...prev,
          pages: prev.pages.map((pg) =>
            pg.id === prev.activePageId ? { ...pg, elements: updater(pg.elements) } : pg
          ),
        };
      });
    },
    [pushHistorySnapshot]
  );

  const updateElementById = useCallback(
    (id: string, updater: (el: EditorElement) => EditorElement, commit = true) => {
      updateActivePageElements(
        (els) => els.map((el) => (el.id === id ? updater(el) : el)),
        commit
      );
    },
    [updateActivePageElements]
  );

  const appendElement = (el: EditorElement) => {
    updateActivePageElements((els) => [...els, el], true);
    setSelectedIds([el.id]);
    setActiveTool('select');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheet('none');
    }
  };

  // Element insertion actions
  const handleAddText = (preset: 'heading' | 'subheading' | 'body' | 'formula' | 'quote' | 'badge') => {
    const cx = Math.round(activePage.width / 2);
    const cy = Math.round(activePage.height / 2);
    const map: Record<typeof preset, Partial<TextElement> & { text: string; width: number; height: number }> = {
      heading: { name: 'Título', text: 'Título Principal', width: 460, height: 66, fontSize: 38, fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#0F172A' },
      subheading: { name: 'Subtítulo', text: 'Subtítulo da Secção', width: 380, height: 46, fontSize: 24, fontWeight: 600, fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#0E4D8B' },
      body: { name: 'Corpo de texto', text: 'Escreva aqui o conteúdo explicativo. Duplo clique para editar directamente no canvas.', width: 420, height: 84, fontSize: 16, fontWeight: 400, fontFamily: '"Public Sans", sans-serif', color: '#334155', lineHeight: 1.5 },
      formula: { name: 'Fórmula', text: "f(x) = a·x² + b·x + c\nΔ = b² - 4ac", width: 340, height: 78, fontSize: 20, fontWeight: 600, fontFamily: '"IBM Plex Mono", monospace', color: '#0A2542', backgroundColor: '#EFF6FC', padding: 14, borderRadius: 10 },
      quote: { name: 'Citação', text: '“A educação é a arma mais poderosa que pode usar para mudar o mundo.”', width: 420, height: 82, fontSize: 17, fontWeight: 500, fontStyle: 'italic', fontFamily: 'Georgia, serif', color: '#1E293B', backgroundColor: '#FEF3C7', padding: 14, borderRadius: 10 },
      badge: { name: 'Etiqueta', text: 'CAPÍTULO 01', width: 170, height: 34, fontSize: 12, fontWeight: 700, fontFamily: '"IBM Plex Mono", monospace', color: '#FFFFFF', backgroundColor: '#0E4D8B', textAlign: 'center', letterSpacing: 1.2, padding: 8, borderRadius: 8 },
    };
    const spec = map[preset];
    appendElement({
      id: uid('txt'),
      type: 'text',
      x: Math.max(20, Math.round(cx - spec.width / 2)),
      y: Math.max(20, Math.round(cy - spec.height / 2)),
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      fontStyle: 'normal',
      textDecoration: 'none',
      textAlign: 'left',
      lineHeight: 1.35,
      letterSpacing: 0,
      padding: 4,
      borderRadius: 6,
      ...spec,
    } as TextElement);
  };

  const handleAddShape = (kind: ShapeKind) => {
    const w = kind === 'line' ? 280 : kind === 'circle' ? 140 : 200;
    const h = kind === 'line' ? 16 : kind === 'circle' ? 140 : 120;
    const el: ShapeElement = {
      id: uid('shp'),
      type: 'shape',
      name: `Forma ${kind}`,
      x: Math.round(activePage.width / 2 - w / 2),
      y: Math.round(activePage.height / 2 - h / 2),
      width: w,
      height: h,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      shape: kind,
      fill: kind === 'line' ? 'transparent' : kind === 'triangle' || kind === 'star' ? '#D97706' : '#0E4D8B',
      stroke: kind === 'line' ? '#0E4D8B' : 'transparent',
      strokeWidth: kind === 'line' ? 4 : 0,
      cornerRadius: kind === 'rounded-rect' ? 16 : 0,
    };
    appendElement(el);
  };

  const handleAddConnector = (style: ConnectorElement['style'], dashed = false) => {
    const el: ConnectorElement = {
      id: uid('con'),
      type: 'connector',
      name: 'Conector',
      x: Math.round(activePage.width / 2 - 110),
      y: Math.round(activePage.height / 2 - (style === 'straight' ? 14 : 45)),
      width: 220,
      height: style === 'straight' ? 28 : 90,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      style,
      dashed,
      startHead: 'none',
      endHead: 'arrow',
      stroke: '#0E4D8B',
      strokeWidth: 3,
      direction: style === 'straight' ? 'lr' : 'tl-br',
    };
    appendElement(el);
  };

  const handleAddDiagram = (kind: 'flow' | 'mindmap' | 'comparison') => {
    const cx = Math.round(activePage.width / 2);
    const cy = Math.round(activePage.height / 2);
    const groupId = uid('grp');
    let batch: EditorElement[] = [];

    if (kind === 'flow') {
      batch = [
        { id: uid('shp'), type: 'shape', name: 'Etapa 1', groupId, x: cx - 280, y: cy - 40, width: 150, height: 80, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#0E4D8B', stroke: 'transparent', strokeWidth: 0, cornerRadius: 12 },
        { id: uid('txt'), type: 'text', name: 'Texto 1', groupId, x: cx - 270, y: cy - 16, width: 130, height: 34, rotation: 0, opacity: 1, locked: false, visible: true, text: '1. Início', fontFamily: '"Public Sans", sans-serif', fontSize: 15, fontWeight: 700, fontStyle: 'normal', textDecoration: 'none', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0, color: '#FFFFFF', padding: 4 },
        { id: uid('con'), type: 'connector', name: 'Seta 1', groupId, x: cx - 130, y: cy - 12, width: 55, height: 24, rotation: 0, opacity: 1, locked: false, visible: true, style: 'straight', startHead: 'none', endHead: 'arrow', stroke: '#0E4D8B', strokeWidth: 2.5, direction: 'lr' },
        { id: uid('shp'), type: 'shape', name: 'Etapa 2', groupId, x: cx - 75, y: cy - 40, width: 150, height: 80, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#1B6FB8', stroke: 'transparent', strokeWidth: 0, cornerRadius: 12 },
        { id: uid('txt'), type: 'text', name: 'Texto 2', groupId, x: cx - 65, y: cy - 16, width: 130, height: 34, rotation: 0, opacity: 1, locked: false, visible: true, text: '2. Processo', fontFamily: '"Public Sans", sans-serif', fontSize: 15, fontWeight: 700, fontStyle: 'normal', textDecoration: 'none', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0, color: '#FFFFFF', padding: 4 },
        { id: uid('con'), type: 'connector', name: 'Seta 2', groupId, x: cx + 75, y: cy - 12, width: 55, height: 24, rotation: 0, opacity: 1, locked: false, visible: true, style: 'straight', startHead: 'none', endHead: 'arrow', stroke: '#0E4D8B', strokeWidth: 2.5, direction: 'lr' },
        { id: uid('shp'), type: 'shape', name: 'Etapa 3', groupId, x: cx + 130, y: cy - 40, width: 150, height: 80, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#059669', stroke: 'transparent', strokeWidth: 0, cornerRadius: 12 },
        { id: uid('txt'), type: 'text', name: 'Texto 3', groupId, x: cx + 140, y: cy - 16, width: 130, height: 34, rotation: 0, opacity: 1, locked: false, visible: true, text: '3. Resultado', fontFamily: '"Public Sans", sans-serif', fontSize: 15, fontWeight: 700, fontStyle: 'normal', textDecoration: 'none', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0, color: '#FFFFFF', padding: 4 },
      ];
    } else if (kind === 'mindmap') {
      batch = [
        { id: uid('con'), type: 'connector', name: 'Ramo L', groupId, x: cx - 220, y: cy - 90, width: 160, height: 90, rotation: 0, opacity: 1, locked: false, visible: true, style: 'curved', startHead: 'none', endHead: 'arrow', stroke: '#0E4D8B', strokeWidth: 2.5, direction: 'rl' },
        { id: uid('con'), type: 'connector', name: 'Ramo R', groupId, x: cx + 60, y: cy - 90, width: 160, height: 90, rotation: 0, opacity: 1, locked: false, visible: true, style: 'curved', startHead: 'none', endHead: 'arrow', stroke: '#D97706', strokeWidth: 2.5, direction: 'lr' },
        { id: uid('shp'), type: 'shape', name: 'Tema Central', groupId, x: cx - 90, y: cy - 40, width: 180, height: 80, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#0E4D8B', stroke: 'transparent', strokeWidth: 0, cornerRadius: 24, shadow: true },
        { id: uid('txt'), type: 'text', name: 'Texto Centro', groupId, x: cx - 80, y: cy - 16, width: 160, height: 34, rotation: 0, opacity: 1, locked: false, visible: true, text: 'Ideia Central', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 16, fontWeight: 700, fontStyle: 'normal', textDecoration: 'none', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0, color: '#FFFFFF', padding: 4 },
        { id: uid('shp'), type: 'shape', name: 'Subtema A', groupId, x: cx - 300, y: cy - 126, width: 140, height: 60, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#FFFFFF', stroke: '#0E4D8B', strokeWidth: 2, cornerRadius: 12 },
        { id: uid('txt'), type: 'text', name: 'Texto A', groupId, x: cx - 290, y: cy - 110, width: 120, height: 30, rotation: 0, opacity: 1, locked: false, visible: true, text: 'Subtema A', fontFamily: '"Public Sans", sans-serif', fontSize: 13, fontWeight: 600, fontStyle: 'normal', textDecoration: 'none', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0, color: '#0F172A', padding: 4 },
        { id: uid('shp'), type: 'shape', name: 'Subtema B', groupId, x: cx + 160, y: cy - 126, width: 140, height: 60, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#FFFFFF', stroke: '#D97706', strokeWidth: 2, cornerRadius: 12 },
        { id: uid('txt'), type: 'text', name: 'Texto B', groupId, x: cx + 170, y: cy - 110, width: 120, height: 30, rotation: 0, opacity: 1, locked: false, visible: true, text: 'Subtema B', fontFamily: '"Public Sans", sans-serif', fontSize: 13, fontWeight: 600, fontStyle: 'normal', textDecoration: 'none', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0, color: '#0F172A', padding: 4 },
      ];
    } else {
      batch = [
        { id: uid('shp'), type: 'shape', name: 'Coluna A', groupId, x: cx - 260, y: cy - 110, width: 245, height: 220, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#EFF6FC', stroke: '#0E4D8B', strokeWidth: 1.5, cornerRadius: 14 },
        { id: uid('txt'), type: 'text', name: 'Título A', groupId, x: cx - 240, y: cy - 92, width: 205, height: 32, rotation: 0, opacity: 1, locked: false, visible: true, text: 'Conceito A', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 18, fontWeight: 700, fontStyle: 'normal', textDecoration: 'none', textAlign: 'left', lineHeight: 1.2, letterSpacing: 0, color: '#0E4D8B', padding: 4 },
        { id: uid('txt'), type: 'text', name: 'Lista A', groupId, x: cx - 240, y: cy - 50, width: 205, height: 130, rotation: 0, opacity: 1, locked: false, visible: true, text: '• Característica 1\n• Característica 2\n• Exemplo prático', fontFamily: '"Public Sans", sans-serif', fontSize: 14, fontWeight: 400, fontStyle: 'normal', textDecoration: 'none', textAlign: 'left', lineHeight: 1.65, letterSpacing: 0, color: '#1E293B', padding: 4 },
        { id: uid('shp'), type: 'shape', name: 'Coluna B', groupId, x: cx + 15, y: cy - 110, width: 245, height: 220, rotation: 0, opacity: 1, locked: false, visible: true, shape: 'rounded-rect', fill: '#FEF3C7', stroke: '#D97706', strokeWidth: 1.5, cornerRadius: 14 },
        { id: uid('txt'), type: 'text', name: 'Título B', groupId, x: cx + 35, y: cy - 92, width: 205, height: 32, rotation: 0, opacity: 1, locked: false, visible: true, text: 'Conceito B', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 18, fontWeight: 700, fontStyle: 'normal', textDecoration: 'none', textAlign: 'left', lineHeight: 1.2, letterSpacing: 0, color: '#92400E', padding: 4 },
        { id: uid('txt'), type: 'text', name: 'Lista B', groupId, x: cx + 35, y: cy - 50, width: 205, height: 130, rotation: 0, opacity: 1, locked: false, visible: true, text: '• Característica 1\n• Característica 2\n• Exemplo prático', fontFamily: '"Public Sans", sans-serif', fontSize: 14, fontWeight: 400, fontStyle: 'normal', textDecoration: 'none', textAlign: 'left', lineHeight: 1.65, letterSpacing: 0, color: '#78350F', padding: 4 },
      ];
    }
    updateActivePageElements((els) => [...els, ...batch], true);
    setSelectedIds(batch.map((b) => b.id));
    setActiveTool('select');
    showToast('Diagrama inserido no canvas.');
  };

  const handleAddTable = (preset: 'basic' | 'grades' | 'schedule' | 'comparison') => {
    const matrices: Record<typeof preset, string[][]> = {
      basic: [
        ['Coluna A', 'Coluna B', 'Coluna C'],
        ['Item 1', 'Descrição', 'Valor'],
        ['Item 2', 'Descrição', 'Valor'],
        ['Item 3', 'Descrição', 'Valor'],
      ],
      grades: [
        ['Disciplina', 'Teste 1', 'Exame', 'Média'],
        ['Cálculo I', '15', '17', '16'],
        ['Algoritmos', '16', '18', '17'],
        ['Física I', '14', '15', '14,5'],
      ],
      schedule: [
        ['Hora', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
        ['08:00', 'Mat.', 'Fís.', 'Port.', 'Quím.', 'Bio.'],
        ['10:00', 'Hist.', 'Mat.', 'Ing.', 'Fís.', 'Est.'],
        ['14:00', 'Rev.', 'Lab.', 'Sim.', 'Rev.', 'Proj.'],
      ],
      comparison: [
        ['Critério', 'Abordagem A', 'Abordagem B'],
        ['Custo', 'Baixo', 'Médio'],
        ['Velocidade', 'Rápida', 'Moderada'],
        ['Precisão', 'Alta', 'Muito Alta'],
      ],
    };
    const rows = matrices[preset];
    const el: TableElement = {
      id: uid('tbl'),
      type: 'table',
      name: `Tabela ${preset}`,
      x: Math.max(24, Math.round(activePage.width / 2 - 260)),
      y: Math.max(24, Math.round(activePage.height / 2 - 110)),
      width: 520,
      height: 220,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      rows,
      headerRow: true,
      headerBg: '#0E4D8B',
      headerColor: '#FFFFFF',
      cellBg: '#FFFFFF',
      stripeBg: '#F1F5F9',
      textColor: '#1E293B',
      borderColor: '#CBD5E1',
      fontSize: 13,
    };
    appendElement(el);
  };

  const handleAddChart = (kind: ChartKind) => {
    const el: ChartElement = {
      id: uid('cht'),
      type: 'chart',
      name: `Gráfico (${kind})`,
      x: Math.max(24, Math.round(activePage.width / 2 - 240)),
      y: Math.max(24, Math.round(activePage.height / 2 - 160)),
      width: 480,
      height: 320,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      chartKind: kind,
      title: kind === 'pie' || kind === 'donut' ? 'Distribuição por Tema' : 'Evolução de Desempenho',
      showValues: true,
      showLegend: true,
      backgroundColor: '#FFFFFF',
      textColor: '#0F172A',
      gridColor: '#E2E8F0',
      data: [
        { id: uid('d'), label: 'Mód. 1', value: 14, color: '#0E4D8B' },
        { id: uid('d'), label: 'Mód. 2', value: 16, color: '#1B6FB8' },
        { id: uid('d'), label: 'Mód. 3', value: 18, color: '#D97706' },
        { id: uid('d'), label: 'Mód. 4', value: 17, color: '#059669' },
      ],
    };
    appendElement(el);
  };

  const handleAddIcon = (iconId: string, label: string) => {
    const el: IconElement = {
      id: uid('ico'),
      type: 'icon',
      name: `Ícone ${label}`,
      iconId,
      x: Math.round(activePage.width / 2 - 36),
      y: Math.round(activePage.height / 2 - 36),
      width: 72,
      height: 72,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      color: '#0E4D8B',
      strokeWidth: 1.9,
    };
    appendElement(el);
  };

  const insertImageSrc = (src: string, alt: string, cx?: number, cy?: number) => {
    const w = 340;
    const h = 220;
    const el: ImageElement = {
      id: uid('img'),
      type: 'image',
      name: alt.slice(0, 24),
      src,
      alt,
      x: Math.max(16, Math.round((cx ?? activePage.width / 2) - w / 2)),
      y: Math.max(16, Math.round((cy ?? activePage.height / 2) - h / 2)),
      width: w,
      height: h,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      fit: 'cover',
      borderRadius: 12,
      filters: { ...DEFAULT_IMAGE_FILTERS },
      crop: { ...DEFAULT_IMAGE_CROP },
    };
    appendElement(el);
  };

  const readFileAsDataUrl = (file: File, onReady: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => onReady(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  // Layer & grouping operations
  const handleDuplicateSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const clones: EditorElement[] = [];
    const idMap: Record<string, string> = {};
    activePage.elements.forEach((el) => {
      if (selectedIds.includes(el.id)) {
        const nextGroup = el.groupId ? (idMap[el.groupId] ||= uid('grp')) : null;
        clones.push({
          ...JSON.parse(JSON.stringify(el)),
          id: uid(el.type.slice(0, 3)),
          x: el.x + 22,
          y: el.y + 22,
          locked: false,
          lockedByTeacher: false,
          groupId: nextGroup,
        });
      }
    });
    updateActivePageElements((els) => [...els, ...clones], true);
    setSelectedIds(clones.map((c) => c.id));
  }, [activePage.elements, selectedIds, updateActivePageElements]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const hasProtected = activePage.elements.some(
      (el) => selectedIds.includes(el.id) && role === 'estudante' && el.lockedByTeacher
    );
    if (hasProtected) {
      showToast('Existem elementos protegidos pelo docente na selecção.');
      return;
    }
    updateActivePageElements((els) => els.filter((el) => !selectedIds.includes(el.id)), true);
    setSelectedIds([]);
  }, [activePage.elements, selectedIds, role, showToast, updateActivePageElements]);

  const handleReorderLayer = (id: string, dir: 'up' | 'down') => {
    updateActivePageElements((els) => {
      const idx = els.findIndex((e) => e.id === id);
      if (idx === -1) return els;
      const target = dir === 'up' ? idx + 1 : idx - 1;
      if (target < 0 || target >= els.length) return els;
      const copy = [...els];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    }, true);
  };

  const handleBringForward = () => {
    if (selectedIds.length !== 1) return;
    handleReorderLayer(selectedIds[0], 'up');
  };

  const handleSendBackward = () => {
    if (selectedIds.length !== 1) return;
    handleReorderLayer(selectedIds[0], 'down');
  };

  const handleToggleLock = (singleId?: string) => {
    const ids = singleId ? [singleId] : selectedIds;
    if (ids.length === 0) return;
    const targetEls = activePage.elements.filter((e) => ids.includes(e.id));
    if (role === 'estudante' && targetEls.some((e) => e.lockedByTeacher)) {
      showToast('Apenas o Professor pode desbloquear elementos protegidos.');
      return;
    }
    const allLocked = targetEls.every((e) => e.locked);
    updateActivePageElements(
      (els) => els.map((e) => (ids.includes(e.id) ? { ...e, locked: !allLocked } : e)),
      true
    );
  };

  const handleGroupToggle = () => {
    if (selectedIds.length === 0) return;
    const sel = activePage.elements.filter((e) => selectedIds.includes(e.id));
    const anyGrouped = sel.some((e) => Boolean(e.groupId));
    if (anyGrouped) {
      updateActivePageElements(
        (els) => els.map((e) => (selectedIds.includes(e.id) ? { ...e, groupId: null } : e)),
        true
      );
      showToast('Elementos desagrupados.');
    } else if (sel.length > 1) {
      const gid = uid('grp');
      updateActivePageElements(
        (els) => els.map((e) => (selectedIds.includes(e.id) ? { ...e, groupId: gid } : e)),
        true
      );
      showToast('Elementos agrupados.');
    }
  };

  const handleAlignSelected = (mode: 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom') => {
    if (selectedIds.length === 0) return;
    const sel = activePage.elements.filter((e) => selectedIds.includes(e.id));
    const refLeft = sel.length === 1 ? 0 : Math.min(...sel.map((e) => e.x));
    const refTop = sel.length === 1 ? 0 : Math.min(...sel.map((e) => e.y));
    const refRight = sel.length === 1 ? activePage.width : Math.max(...sel.map((e) => e.x + e.width));
    const refBottom = sel.length === 1 ? activePage.height : Math.max(...sel.map((e) => e.y + e.height));
    const refCx = (refLeft + refRight) / 2;
    const refCy = (refTop + refBottom) / 2;

    updateActivePageElements(
      (els) =>
        els.map((e) => {
          if (!selectedIds.includes(e.id)) return e;
          if (mode === 'left') return { ...e, x: Math.round(refLeft) };
          if (mode === 'right') return { ...e, x: Math.round(refRight - e.width) };
          if (mode === 'center-h') return { ...e, x: Math.round(refCx - e.width / 2) };
          if (mode === 'top') return { ...e, y: Math.round(refTop) };
          if (mode === 'bottom') return { ...e, y: Math.round(refBottom - e.height) };
          return { ...e, y: Math.round(refCy - e.height / 2) };
        }),
      true
    );
  };

  const handleDistributeSelected = (axis: 'h' | 'v') => {
    if (selectedIds.length < 3) return;
    const sorted = [...activePage.elements]
      .filter((e) => selectedIds.includes(e.id))
      .sort((a, b) => (axis === 'h' ? a.x - b.x : a.y - b.y));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const span = axis === 'h' ? last.x - first.x : last.y - first.y;
    const step = span / (sorted.length - 1);
    const posMap: Record<string, number> = {};
    sorted.forEach((el, i) => {
      posMap[el.id] = Math.round((axis === 'h' ? first.x : first.y) + step * i);
    });
    updateActivePageElements(
      (els) =>
        els.map((e) => {
          if (posMap[e.id] === undefined) return e;
          return axis === 'h' ? { ...e, x: posMap[e.id] } : { ...e, y: posMap[e.id] };
        }),
      true
    );
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;
      if (inInput) return;

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        handleRedo();
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicateSelected();
      } else if (mod && e.key.toLowerCase() === 'c') {
        if (selectedIds.length > 0) {
          clipboardRef.current = JSON.parse(
            JSON.stringify(activePage.elements.filter((el) => selectedIds.includes(el.id)))
          );
          showToast('Copiado.');
        }
      } else if (mod && e.key.toLowerCase() === 'v') {
        if (clipboardRef.current.length > 0) {
          e.preventDefault();
          const pasted = clipboardRef.current.map((el) => ({
            ...JSON.parse(JSON.stringify(el)),
            id: uid(el.type.slice(0, 3)),
            x: el.x + 24,
            y: el.y + 24,
            locked: false,
            lockedByTeacher: false,
          }));
          updateActivePageElements((els) => [...els, ...pasted], true);
          setSelectedIds(pasted.map((p) => p.id));
        }
      } else if (mod && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        handleGroupToggle();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
      } else if (e.key === 'Escape') {
        setSelectedIds([]);
        setActiveTool('select');
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedIds.length > 0) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        updateActivePageElements(
          (els) =>
            els.map((el) =>
              selectedIds.includes(el.id) && !el.locked && !(role === 'estudante' && el.lockedByTeacher)
                ? { ...el, x: el.x + dx, y: el.y + dy }
                : el
            ),
          false
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage.elements, handleDeleteSelected, handleDuplicateSelected, handleRedo, handleUndo, role, selectedIds, showToast, updateActivePageElements]);

  // Page management
  const handleAddPage = () => {
    pushHistorySnapshot(project.pages);
    const nextPg: EditorPage = {
      id: uid('pg'),
      name: `Página ${project.pages.length + 1}`,
      width: activePage.width,
      height: activePage.height,
      backgroundColor: '#FFFFFF',
      elements: [],
    };
    setProject((prev) => ({
      ...prev,
      pages: [...prev.pages, nextPg],
      activePageId: nextPg.id,
    }));
    setSelectedIds([]);
  };

  const handleDuplicatePage = (pageId: string) => {
    pushHistorySnapshot(project.pages);
    const src = project.pages.find((p) => p.id === pageId);
    if (!src) return;
    const copy: EditorPage = {
      ...JSON.parse(JSON.stringify(src)),
      id: uid('pg'),
      name: `${src.name} (cópia)`,
      elements: src.elements.map((e) => ({ ...JSON.parse(JSON.stringify(e)), id: uid(e.type.slice(0, 3)) })),
    };
    setProject((prev) => {
      const idx = prev.pages.findIndex((p) => p.id === pageId);
      const next = [...prev.pages];
      next.splice(idx + 1, 0, copy);
      return { ...prev, pages: next, activePageId: copy.id };
    });
    setSelectedIds([]);
  };

  const handleDeletePage = (pageId: string) => {
    if (project.pages.length <= 1) {
      showToast('O projecto precisa de pelo menos uma página.');
      return;
    }
    pushHistorySnapshot(project.pages);
    setProject((prev) => {
      const next = prev.pages.filter((p) => p.id !== pageId);
      return {
        ...prev,
        pages: next,
        activePageId: prev.activePageId === pageId ? next[0].id : prev.activePageId,
      };
    });
    setSelectedIds([]);
  };

  const handleMovePage = (pageId: string, dir: -1 | 1) => {
    const idx = project.pages.findIndex((p) => p.id === pageId);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= project.pages.length) return;
    pushHistorySnapshot(project.pages);
    setProject((prev) => {
      const next = [...prev.pages];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, pages: next };
    });
  };

  const handleApplyTemplate = (tpl: EditorTemplate) => {
    const created = cloneTemplateToProject(tpl, role, tpl.category);
    setHistory([]);
    setFuture([]);
    setProject(created);
    setSelectedIds([]);
    setZoom(computeFitZoom(created.pages[0]));
    showToast(`Modelo "${tpl.title}" carregado.`);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheet('none');
    }
  };

  const handleApplyPreset = (presetId: PagePresetId) => {
    const p = PAGE_PRESETS.find((item) => item.id === presetId);
    if (!p) return;
    pushHistorySnapshot(project.pages);
    setProject((prev) => ({
      ...prev,
      preset: presetId,
      pages: prev.pages.map((pg) =>
        pg.id === prev.activePageId ? { ...pg, width: p.width, height: p.height } : pg
      ),
    }));
    setZoom(computeFitZoom({ ...activePage, width: p.width, height: p.height }));
  };

  const handleExport = async (opts: {
    format: 'png' | 'jpg' | 'svg' | 'pdf';
    scope: 'current' | 'all';
    pdfMode: 'original' | 'a4-portrait' | 'a4-landscape';
    scale: number;
  }) => {
    try {
      if (opts.format === 'svg') {
        await downloadPageSvg(activePage, project.title);
      } else if (opts.format === 'png') {
        await downloadPageImage(activePage, project.title, 'png', opts.scale);
      } else if (opts.format === 'jpg') {
        await downloadPageImage(activePage, project.title, 'jpeg', opts.scale);
      } else {
        const pagesToExport = opts.scope === 'all' ? project.pages : [activePage];
        await downloadPagesPdf(pagesToExport, project.title, opts.pdfMode, opts.scale);
      }
      showToast(`Exportação ${opts.format.toUpperCase()} concluída.`);
    } catch {
      showToast('Não foi possível exportar este ficheiro.');
    }
  };

  const handlePublishToLibrary = (data: {
    title: string;
    category: DocumentCategory;
    universityId: string;
    subjectName: string;
    description: string;
  }) => {
    const uni = universities.find((u) => u.id === data.universityId) || universities[0];
    const newDoc: AcademicDocument = {
      id: uid('doc'),
      title: data.title,
      shortTitle: data.title.slice(0, 28),
      category: data.category,
      universityId: uni.id,
      universityAcronym: uni.acronym,
      facultyName: 'Estúdio Gráfico',
      courseName: 'Material Visual',
      subjectId: 's-studio',
      subjectName: data.subjectName,
      year: new Date().getFullYear(),
      semester: '2026',
      pages: project.pages.length,
      fileSize: `${(project.pages.length * 0.4).toFixed(1)} MB`,
      downloads: 0,
      rating: 5,
      author: defaultAuthorName,
      uploadedAt: 'Agora mesmo',
      coverType: 'editorial',
      coverColor: '#0E4D8B',
      description: data.description,
      status: role === 'professor' ? 'Aprovado' : 'Pendente',
      isRecent: true,
      pdfPages: project.pages.map((pg, idx) => ({
        number: idx + 1,
        heading: pg.name,
        sections: [
          {
            title: 'Conteúdo criado no Estúdio Gráfico',
            content:
              pg.elements
                .filter((e): e is TextElement => e.type === 'text')
                .map((t) => t.text)
                .join(' — ') || 'Página gráfica visual.',
          },
        ],
      })),
    };
    onPublishDocument(newDoc);
    showToast(
      role === 'professor'
        ? 'Material publicado na Biblioteca Académica.'
        : 'Material enviado para aprovação administrativa.'
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-[#F7F9FB] dark:bg-[#0B111A] overflow-hidden">
      {/* Studio Top Toolbar */}
      <div className="h-13 shrink-0 bg-white dark:bg-[#111A26] border-b border-slate-200 dark:border-slate-800 px-2.5 sm:px-4 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        {/* Left group */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          {onBackToHub && (
            <button
              type="button"
              onClick={onBackToHub}
              title="Voltar ao Estúdio"
              className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Estúdio</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setProjectsOpen(true)}
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FolderOpen size={14} />
            <span className="hidden sm:inline">Projectos</span>
          </button>

          <input
            type="text"
            value={project.title}
            onChange={(e) => setProject((prev) => ({ ...prev, title: e.target.value }))}
            aria-label="Título do projecto"
            className="h-8 w-36 sm:w-52 px-2 rounded-lg bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-slate-50 dark:focus:bg-slate-900 border border-transparent focus:border-[#0E4D8B] text-xs font-display font-semibold text-slate-900 dark:text-white focus:outline-none truncate"
          />

          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-slate-500 whitespace-nowrap">
            {saveState === 'saving' ? (
              <>
                <Loader2 size={11} className="animate-spin" /> A guardar...
              </>
            ) : (
              <>
                <Check size={12} className="text-emerald-600" /> Guardado
              </>
            )}
          </span>
        </div>

        {/* Center group: Canvas tools & Undo/Redo & Zoom */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            title="Desfazer (Ctrl+Z)"
            className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-35"
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Refazer (Ctrl+Y)"
            className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-35"
          >
            <Redo2 size={15} />
          </button>

          <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block" />

          <button
            type="button"
            onClick={() => setActiveTool('select')}
            title="Seleccionar"
            className={`h-8 w-8 rounded-lg hidden sm:flex items-center justify-center cursor-pointer ${activeTool === 'select' ? 'bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6]' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <MousePointer2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('hand')}
            title="Mover área de trabalho (Espaço)"
            className={`h-8 w-8 rounded-lg hidden sm:flex items-center justify-center cursor-pointer ${activeTool === 'hand' ? 'bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6]' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <Hand size={15} />
          </button>

          <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden md:block" />

          <div className="hidden md:flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.1).toFixed(2))))}
              title="Reduzir zoom"
              className="h-8 w-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              <ZoomOut size={14} />
            </button>
            <span className="w-11 text-center font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.1).toFixed(2))))}
              title="Aumentar zoom"
              className="h-8 w-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={() => setZoom(computeFitZoom(activePage))}
              title="Ajustar à janela"
              className="h-8 w-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              <Maximize2 size={13} />
            </button>
          </div>
        </div>

        {/* Right group: Role switcher + Publish + Export */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setRole('estudante');
                showToast('Modo Estudante activo.');
              }}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer ${role === 'estudante' ? 'bg-white dark:bg-slate-800 text-[#0E4D8B] dark:text-[#66A6E6] shadow-xs' : 'text-slate-500'}`}
            >
              Estudante
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('professor');
                showToast('Modo Professor activo: pode proteger elementos e publicar directamente.');
              }}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer ${role === 'professor' ? 'bg-white dark:bg-slate-800 text-[#0E4D8B] dark:text-[#66A6E6] shadow-xs' : 'text-slate-500'}`}
            >
              Professor
            </button>
          </div>

          {onSaveToCloud && (
            <div className="hidden sm:flex items-center gap-1.5">
              <select
                value={cloudPrivacy}
                onChange={(e) => setCloudPrivacy(e.target.value as 'private' | 'public' | 'unlisted')}
                aria-label="Privacidade do design"
                className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-medium cursor-pointer"
              >
                <option value="private">Privado</option>
                <option value="unlisted">Por ligação</option>
                <option value="public">Público</option>
              </select>
              <button
                type="button"
                disabled={cloudSaving}
                onClick={async () => {
                  setCloudSaving(true);
                  try {
                    const saved = await onSaveToCloud(project, {
                      slug: cloudSlug,
                      privacy: cloudPrivacy,
                      allowDuplicate: cloudMeta?.allowDuplicate ?? true,
                      category: cloudMeta?.category ?? 'universitario',
                    });
                    if (saved?.slug) setCloudSlug(saved.slug);
                  } finally {
                    setCloudSaving(false);
                  }
                }}
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <Cloud size={14} />
                <span>{cloudSaving ? 'A guardar...' : 'Guardar'}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setPublishOpen(true)}
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen size={14} />
            <span className="hidden sm:inline">Biblioteca</span>
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="h-8 px-3 rounded-lg bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download size={14} />
            <span>Exportar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                setMobileSheet(mobileSheet === 'props' ? 'none' : 'props');
              } else {
                setRightDrawerOpen((v) => !v);
              }
            }}
            title="Painel de propriedades"
            className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
          >
            <PanelRight size={15} />
          </button>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Desktop Left Icon Rail */}
        <aside className="hidden lg:flex w-[68px] shrink-0 flex-col items-center py-2 gap-1 bg-white dark:bg-[#111A26] border-r border-slate-200 dark:border-slate-800 overflow-y-auto subtle-scroll">
          {RAIL_ITEMS.map((item) => {
            const active = leftDrawerOpen && toolTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (toolTab === item.id && leftDrawerOpen) {
                    setLeftDrawerOpen(false);
                  } else {
                    setToolTab(item.id);
                    setLeftDrawerOpen(true);
                  }
                }}
                className={`w-[58px] py-2 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Desktop Left Expandable Drawer */}
        {leftDrawerOpen && (
          <aside className="hidden lg:flex w-[268px] shrink-0 flex-col bg-white dark:bg-[#111A26] border-r border-slate-200 dark:border-slate-800 overflow-y-auto subtle-scroll">
            <ToolDrawer
              tab={toolTab}
              page={activePage}
              selectedIds={selectedIds}
              role={role}
              activeTool={activeTool}
              brushColor={brushColor}
              brushWidth={brushWidth}
              onSelectTool={setActiveTool}
              onChangeBrushColor={setBrushColor}
              onChangeBrushWidth={setBrushWidth}
              onApplyTemplate={handleApplyTemplate}
              onAddText={handleAddText}
              onAddShape={handleAddShape}
              onAddConnector={handleAddConnector}
              onAddDiagram={handleAddDiagram}
              onAddTable={handleAddTable}
              onAddChart={handleAddChart}
              onAddIcon={handleAddIcon}
              onAddImageFromUrl={(src, alt) => insertImageSrc(src, alt)}
              onUploadImageFile={(file) => readFileAsDataUrl(file, (url) => insertImageSrc(url, file.name))}
              onSelectIds={setSelectedIds}
              onReorderLayer={handleReorderLayer}
              onToggleLayerVisible={(id) =>
                updateElementById(id, (el) => ({ ...el, visible: !el.visible }))
              }
              onToggleLayerLock={(id) => handleToggleLock(id)}
              onDuplicateLayer={(id) => {
                setSelectedIds([id]);
                const src = activePage.elements.find((e) => e.id === id);
                if (!src) return;
                const copy = {
                  ...JSON.parse(JSON.stringify(src)),
                  id: uid(src.type.slice(0, 3)),
                  x: src.x + 20,
                  y: src.y + 20,
                  locked: false,
                  lockedByTeacher: false,
                };
                updateActivePageElements((els) => [...els, copy], true);
                setSelectedIds([copy.id]);
              }}
              onDeleteLayer={(id) => {
                const target = activePage.elements.find((e) => e.id === id);
                if (role === 'estudante' && target?.lockedByTeacher) {
                  showToast('Elemento protegido pelo docente.');
                  return;
                }
                updateActivePageElements((els) => els.filter((e) => e.id !== id), true);
                setSelectedIds((prev) => prev.filter((item) => item !== id));
              }}
              onGroupToggle={handleGroupToggle}
            />
          </aside>
        )}

        {/* Central Canvas Area */}
        <EditorCanvas
          page={activePage}
          selectedIds={selectedIds}
          onSelectIds={setSelectedIds}
          zoom={zoom}
          onChangeZoom={setZoom}
          showGrid={showGrid}
          snapEnabled={snapEnabled}
          activeTool={activeTool}
          brushColor={brushColor}
          brushWidth={brushWidth}
          role={role}
          onUpdateElements={updateActivePageElements}
          onCommitHistory={commitHistory}
          onDuplicateSelected={handleDuplicateSelected}
          onDeleteSelected={handleDeleteSelected}
          onBringForward={handleBringForward}
          onSendBackward={handleSendBackward}
          onToggleLock={() => handleToggleLock()}
          onGroupToggle={handleGroupToggle}
          onDropImageFile={(file, cx, cy) =>
            readFileAsDataUrl(file, (url) => insertImageSrc(url, file.name, cx, cy))
          }
          showToast={showToast}
        />

        {/* Desktop Right Properties Inspector */}
        {rightDrawerOpen && (
          <aside className="hidden lg:flex w-[268px] shrink-0 flex-col bg-white dark:bg-[#111A26] border-l border-slate-200 dark:border-slate-800 overflow-y-auto subtle-scroll">
            <PropertiesPanel
              page={activePage}
              selectedElements={selectedElements}
              role={role}
              showGrid={showGrid}
              snapEnabled={snapEnabled}
              onToggleGrid={() => setShowGrid((g) => !g)}
              onToggleSnap={() => setSnapEnabled((s) => !s)}
              onUpdatePage={(patch) =>
                setProject((prev) => ({
                  ...prev,
                  pages: prev.pages.map((pg) =>
                    pg.id === prev.activePageId ? { ...pg, ...patch } : pg
                  ),
                }))
              }
              onApplyPagePreset={handleApplyPreset}
              onUpdateElement={updateElementById}
              onAlignSelected={handleAlignSelected}
              onDistributeSelected={handleDistributeSelected}
              onGroupToggle={handleGroupToggle}
              onReplaceImageFile={(id, file) =>
                readFileAsDataUrl(file, (url) =>
                  updateElementById(id, (el) => ({ ...el, src: url } as ImageElement))
                )
              }
              onCommitHistory={commitHistory}
            />
          </aside>
        )}

        {/* Mobile Bottom Sheet Drawer */}
        {mobileSheet !== 'none' && (
          <div className="lg:hidden fixed inset-x-0 bottom-14 z-40 max-h-[58vh] flex flex-col rounded-t-2xl bg-white dark:bg-[#111A26] border-t border-slate-200 dark:border-slate-700 shadow-2xl">
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-display font-bold">
                {mobileSheet === 'props' ? 'Propriedades' : RAIL_ITEMS.find((r) => r.id === toolTab)?.label}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheet('none')}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto subtle-scroll">
              {mobileSheet === 'tools' ? (
                <ToolDrawer
                  tab={toolTab}
                  page={activePage}
                  selectedIds={selectedIds}
                  role={role}
                  activeTool={activeTool}
                  brushColor={brushColor}
                  brushWidth={brushWidth}
                  onSelectTool={(t) => {
                    setActiveTool(t);
                    setMobileSheet('none');
                  }}
                  onChangeBrushColor={setBrushColor}
                  onChangeBrushWidth={setBrushWidth}
                  onApplyTemplate={handleApplyTemplate}
                  onAddText={handleAddText}
                  onAddShape={handleAddShape}
                  onAddConnector={handleAddConnector}
                  onAddDiagram={handleAddDiagram}
                  onAddTable={handleAddTable}
                  onAddChart={handleAddChart}
                  onAddIcon={handleAddIcon}
                  onAddImageFromUrl={(src, alt) => insertImageSrc(src, alt)}
                  onUploadImageFile={(file) => readFileAsDataUrl(file, (url) => insertImageSrc(url, file.name))}
                  onSelectIds={setSelectedIds}
                  onReorderLayer={handleReorderLayer}
                  onToggleLayerVisible={(id) =>
                    updateElementById(id, (el) => ({ ...el, visible: !el.visible }))
                  }
                  onToggleLayerLock={(id) => handleToggleLock(id)}
                  onDuplicateLayer={(id) => {
                    const src = activePage.elements.find((e) => e.id === id);
                    if (!src) return;
                    const copy = { ...JSON.parse(JSON.stringify(src)), id: uid(src.type.slice(0, 3)), x: src.x + 18, y: src.y + 18 };
                    updateActivePageElements((els) => [...els, copy], true);
                  }}
                  onDeleteLayer={(id) =>
                    updateActivePageElements((els) => els.filter((e) => e.id !== id), true)
                  }
                  onGroupToggle={handleGroupToggle}
                />
              ) : (
                <PropertiesPanel
                  page={activePage}
                  selectedElements={selectedElements}
                  role={role}
                  showGrid={showGrid}
                  snapEnabled={snapEnabled}
                  onToggleGrid={() => setShowGrid((g) => !g)}
                  onToggleSnap={() => setSnapEnabled((s) => !s)}
                  onUpdatePage={(patch) =>
                    setProject((prev) => ({
                      ...prev,
                      pages: prev.pages.map((pg) =>
                        pg.id === prev.activePageId ? { ...pg, ...patch } : pg
                      ),
                    }))
                  }
                  onApplyPagePreset={handleApplyPreset}
                  onUpdateElement={updateElementById}
                  onAlignSelected={handleAlignSelected}
                  onDistributeSelected={handleDistributeSelected}
                  onGroupToggle={handleGroupToggle}
                  onReplaceImageFile={(id, file) =>
                    readFileAsDataUrl(file, (url) =>
                      updateElementById(id, (el) => ({ ...el, src: url } as ImageElement))
                    )
                  }
                  onCommitHistory={commitHistory}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Page Manager Strip (Desktop) */}
      <div className="hidden lg:flex h-[82px] shrink-0 bg-white dark:bg-[#111A26] border-t border-slate-200 dark:border-slate-800 px-4 items-center gap-3 overflow-x-auto subtle-scroll">
        <div className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums pr-2 border-r border-slate-200 dark:border-slate-800">
          {activePageIndex + 1} / {project.pages.length}
        </div>
        {project.pages.map((pg, idx) => {
          const active = pg.id === activePage.id;
          return (
            <div key={pg.id} className="group relative flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setProject((prev) => ({ ...prev, activePageId: pg.id }));
                  setSelectedIds([]);
                }}
                className={`h-[56px] w-[82px] rounded-lg border-2 p-1 bg-slate-50 dark:bg-slate-900 overflow-hidden cursor-pointer transition-colors ${
                  active ? 'border-[#0E4D8B]' : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
                title={pg.name}
              >
                <PageThumbnail page={pg} idPrefix={`pg-${idx}`} />
              </button>
              <span className="absolute bottom-0.5 left-1.5 px-1 rounded bg-slate-900/75 text-white text-[9px] font-mono">
                {idx + 1}
              </span>
              {active && (
                <div className="flex flex-col gap-0.5">
                  <div className="flex gap-0.5">
                    <button type="button" onClick={() => handleMovePage(pg.id, -1)} disabled={idx === 0} title="Mover esquerda" className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-30"><ChevronLeft size={12} /></button>
                    <button type="button" onClick={() => handleMovePage(pg.id, 1)} disabled={idx === project.pages.length - 1} title="Mover direita" className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-30"><ChevronRight size={12} /></button>
                  </div>
                  <div className="flex gap-0.5">
                    <button type="button" onClick={() => handleDuplicatePage(pg.id)} title="Duplicar página" className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><Copy size={11} /></button>
                    <button type="button" onClick={() => handleDeletePage(pg.id)} title="Eliminar página" className="p-0.5 rounded hover:bg-red-50 text-red-600 cursor-pointer"><Trash2 size={11} /></button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={handleAddPage}
          className="h-[56px] px-3.5 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0E4D8B] text-slate-600 dark:text-slate-300 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus size={15} />
          <span>Nova página</span>
        </button>
      </div>

      {/* Mobile Bottom Tool Bar */}
      <nav className="lg:hidden h-14 shrink-0 bg-white dark:bg-[#111A26] border-t border-slate-200 dark:border-slate-800 flex items-center gap-1 px-2 overflow-x-auto no-scrollbar">
        {RAIL_ITEMS.map((item) => {
          const active = mobileSheet === 'tools' && toolTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (active) {
                  setMobileSheet('none');
                } else {
                  setToolTab(item.id);
                  setMobileSheet('tools');
                }
              }}
              className={`min-w-[58px] h-11 rounded-lg flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6]'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="text-[9px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={handleAddPage}
          className="min-w-[58px] h-11 rounded-lg flex flex-col items-center justify-center gap-0.5 shrink-0 text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
        >
          <Plus size={18} />
          <span className="text-[9px] font-medium leading-none">Página ({project.pages.length})</span>
        </button>
      </nav>

      {/* Modals */}
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        project={project}
        onExport={handleExport}
      />

      <ProjectsModal
        open={projectsOpen}
        onClose={() => setProjectsOpen(false)}
        projects={projects}
        activeProjectId={project.id}
        onOpenProject={(p) => {
          setProject(p);
          setHistory([]);
          setFuture([]);
          setSelectedIds([]);
          setZoom(computeFitZoom(p.pages[0]));
        }}
        onCreateBlank={(preset, title) => {
          const spec = PAGE_PRESETS.find((p) => p.id === preset) || PAGE_PRESETS[0];
          const blank = createBlankProject(title, preset, spec.width, spec.height, role);
          setProject(blank);
          setHistory([]);
          setFuture([]);
          setSelectedIds([]);
          setZoom(computeFitZoom(blank.pages[0]));
          showToast('Novo projecto criado.');
        }}
        onDuplicateProject={async (p) => {
          const copy: EditorProject = {
            ...JSON.parse(JSON.stringify(p)),
            id: uid('prj'),
            title: `${p.title} (cópia)`,
            updatedAt: new Date().toISOString(),
          };
          await saveProject(copy);
          setProjects((prev) => [copy, ...prev]);
          showToast('Projecto duplicado.');
        }}
        onDeleteProject={async (id) => {
          await deleteProject(id);
          setProjects((prev) => {
            const next = prev.filter((p) => p.id !== id);
            if (project.id === id && next[0]) setProject(next[0]);
            return next;
          });
          showToast('Projecto eliminado.');
        }}
      />

      <PublishLibraryModal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        project={project}
        role={role}
        universities={universities}
        onPublish={handlePublishToLibrary}
      />
    </div>
  );
}
