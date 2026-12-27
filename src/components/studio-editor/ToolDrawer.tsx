import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eraser,
  Eye,
  EyeOff,
  Group,
  Highlighter,
  Lock,
  MousePointer2,
  PenTool,
  Search,
  Shield,
  Trash2,
  Ungroup,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  ActiveCanvasTool,
  ChartKind,
  ConnectorElement,
  EDITOR_PALETTE,
  EditorElement,
  EditorPage,
  EditorRole,
  EditorTemplate,
  ShapeKind,
  StudioToolTab,
  TemplateCategory,
} from '../../data/editorTypes';
import { EDITOR_ICONS } from '../../data/editorIcons';
import { EDITOR_TEMPLATES } from '../../data/editorTemplates';
import { ASSETS } from '../../data/mockData';
import { PageThumbnail, renderIconPrimitives } from './ElementRenderer';

interface ToolDrawerProps {
  tab: StudioToolTab;
  page: EditorPage;
  selectedIds: string[];
  role: EditorRole;
  activeTool: ActiveCanvasTool;
  brushColor: string;
  brushWidth: number;
  onSelectTool: (t: ActiveCanvasTool) => void;
  onChangeBrushColor: (c: string) => void;
  onChangeBrushWidth: (w: number) => void;
  onApplyTemplate: (tpl: EditorTemplate) => void;
  onAddText: (preset: 'heading' | 'subheading' | 'body' | 'formula' | 'quote' | 'badge') => void;
  onAddShape: (kind: ShapeKind) => void;
  onAddConnector: (style: ConnectorElement['style'], dashed?: boolean) => void;
  onAddDiagram: (kind: 'flow' | 'mindmap' | 'comparison') => void;
  onAddTable: (preset: 'basic' | 'grades' | 'schedule' | 'comparison') => void;
  onAddChart: (kind: ChartKind) => void;
  onAddIcon: (iconId: string, label: string) => void;
  onAddImageFromUrl: (src: string, alt: string) => void;
  onUploadImageFile: (file: File) => void;
  onSelectIds: (ids: string[]) => void;
  onReorderLayer: (id: string, dir: 'up' | 'down') => void;
  onToggleLayerVisible: (id: string) => void;
  onToggleLayerLock: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  onGroupToggle: () => void;
}

const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Todos',
  'Capas',
  'Apresentações',
  'Ciência',
  'Diagramas',
  'Estudo',
  'Horários',
  'Certificados',
];

export function ToolDrawer({
  tab,
  page,
  selectedIds,
  role,
  activeTool,
  brushColor,
  brushWidth,
  onSelectTool,
  onChangeBrushColor,
  onChangeBrushWidth,
  onApplyTemplate,
  onAddText,
  onAddShape,
  onAddConnector,
  onAddDiagram,
  onAddTable,
  onAddChart,
  onAddIcon,
  onAddImageFromUrl,
  onUploadImageFile,
  onSelectIds,
  onReorderLayer,
  onToggleLayerVisible,
  onToggleLayerLock,
  onDuplicateLayer,
  onDeleteLayer,
  onGroupToggle,
}: ToolDrawerProps) {
  const [tplSearch, setTplSearch] = useState('');
  const [tplCat, setTplCat] = useState<TemplateCategory>('Todos');
  const [iconSearch, setIconSearch] = useState('');

  if (tab === 'templates') {
    const filtered = EDITOR_TEMPLATES.filter((t) => {
      const catOk = tplCat === 'Todos' || t.category === tplCat;
      const q = tplSearch.trim().toLowerCase();
      const qOk = !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    return (
      <div className="p-3.5 space-y-3">
        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
            Modelos Académicos ({filtered.length})
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Clique para abrir e editar no canvas.
          </p>
        </div>

        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={tplSearch}
            onChange={(e) => setTplSearch(e.target.value)}
            placeholder="Procurar modelo (TCC, capa, mapa...)"
            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {TEMPLATE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setTplCat(c)}
              className={`px-2 py-1 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                tplCat === c
                  ? 'bg-[#0E4D8B] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {filtered.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onApplyTemplate(tpl)}
              className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] overflow-hidden hover:border-[#0E4D8B] dark:hover:border-[#4A90D9] transition-colors cursor-pointer group"
            >
              <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-900 p-2 flex items-center justify-center overflow-hidden">
                <div className="w-full h-full shadow-xs rounded-sm overflow-hidden bg-white">
                  <PageThumbnail page={tpl.pages[0]} idPrefix={`tpl-${tpl.id}`} />
                </div>
              </div>
              <div className="p-2.5">
                <p className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-[#0E4D8B] dark:group-hover:text-[#66A6E6] truncate">
                  {tpl.title}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {tpl.category} · {tpl.pages.length} {tpl.pages.length > 1 ? 'págs.' : 'pág.'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'text') {
    const items: { id: Parameters<ToolDrawerProps['onAddText']>[0]; label: string; sample: string; cls: string }[] = [
      { id: 'heading', label: 'Título Principal', sample: 'Título Académico', cls: 'text-lg font-display font-extrabold' },
      { id: 'subheading', label: 'Subtítulo', sample: 'Secção ou Capítulo', cls: 'text-sm font-display font-semibold' },
      { id: 'body', label: 'Texto de Corpo', sample: 'Parágrafo explicativo claro e editável.', cls: 'text-xs font-normal' },
      { id: 'formula', label: 'Bloco de Fórmula', sample: 'E = m · c²  |  f′(x)', cls: 'text-xs font-mono font-semibold text-[#0E4D8B]' },
      { id: 'quote', label: 'Citação / Nota', sample: '“A educação transforma realidades.”', cls: 'text-xs italic' },
      { id: 'badge', label: 'Etiqueta de Destaque', sample: 'CAPÍTULO 01', cls: 'text-[11px] font-mono font-bold tracking-wider' },
    ];
    return (
      <div className="p-3.5 space-y-2.5">
        <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
          Inserir Texto
        </h3>
        <p className="text-[11px] text-slate-500">
          Duplo clique sobre qualquer texto no canvas para editar.
        </p>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onAddText(item.id)}
            className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] hover:border-[#0E4D8B] transition-colors cursor-pointer"
          >
            <span className="block text-[10px] text-slate-500 mb-1">{item.label}</span>
            <span className={`block text-slate-900 dark:text-white ${item.cls}`}>{item.sample}</span>
          </button>
        ))}
      </div>
    );
  }

  if (tab === 'elements') {
    const shapes: { id: ShapeKind; label: string }[] = [
      { id: 'rect', label: 'Rectângulo' },
      { id: 'rounded-rect', label: 'Arredondado' },
      { id: 'circle', label: 'Círculo' },
      { id: 'triangle', label: 'Triângulo' },
      { id: 'diamond', label: 'Losango' },
      { id: 'hexagon', label: 'Hexágono' },
      { id: 'star', label: 'Estrela' },
      { id: 'callout', label: 'Balão' },
      { id: 'line', label: 'Linha' },
    ];

    return (
      <div className="p-3.5 space-y-4">
        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white mb-2">
            Formas Geométricas
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {shapes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onAddShape(s.id)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] hover:border-[#0E4D8B] flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <svg viewBox="0 0 40 30" className="w-9 h-7">
                  {s.id === 'rect' && <rect x="4" y="4" width="32" height="22" fill="#0E4D8B" />}
                  {s.id === 'rounded-rect' && <rect x="4" y="4" width="32" height="22" rx="6" fill="#1B6FB8" />}
                  {s.id === 'circle' && <circle cx="20" cy="15" r="11" fill="#0E4D8B" />}
                  {s.id === 'triangle' && <polygon points="20,3 36,27 4,27" fill="#D97706" />}
                  {s.id === 'diamond' && <polygon points="20,2 36,15 20,28 4,15" fill="#0D9488" />}
                  {s.id === 'hexagon' && <polygon points="11,3 29,3 37,15 29,27 11,27 3,15" fill="#4F46E5" />}
                  {s.id === 'star' && <polygon points="20,2 24,11 34,11 26,17 29,27 20,21 11,27 14,17 6,11 16,11" fill="#D97706" />}
                  {s.id === 'callout' && <path d="M5 4 H35 Q37 4 37 6 V19 Q37 21 35 21 H17 L11 27 L12 21 H5 Q3 21 3 19 V6 Q3 4 5 4Z" fill="#0E4D8B" />}
                  {s.id === 'line' && <line x1="3" y1="15" x2="37" y2="15" stroke="#0E4D8B" strokeWidth="3" strokeLinecap="round" />}
                </svg>
                <span className="text-[10px] text-slate-600 dark:text-slate-300 truncate max-w-full">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white mb-2">
            Setas e Conectores
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Seta Recta', style: 'straight' as const, dashed: false },
              { label: 'Seta Tracejada', style: 'straight' as const, dashed: true },
              { label: 'Conector Curvo', style: 'curved' as const, dashed: false },
              { label: 'Conector Ângulo', style: 'elbow' as const, dashed: false },
            ].map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => onAddConnector(c.style, c.dashed)}
                className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] hover:border-[#0E4D8B] text-[11px] font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white mb-2">
            Diagramas Rápidos
          </h3>
          <div className="space-y-2">
            {[
              { id: 'flow' as const, label: 'Fluxograma de 3 Etapas', desc: 'Blocos ligados por setas' },
              { id: 'mindmap' as const, label: 'Núcleo de Mapa Mental', desc: 'Tema central + 4 ramos' },
              { id: 'comparison' as const, label: 'Bloco Comparativo', desc: 'Duas colunas lado a lado' },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onAddDiagram(d.id)}
                className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] hover:border-[#0E4D8B] cursor-pointer"
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{d.label}</p>
                <p className="text-[10px] text-slate-500">{d.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'tables') {
    const presets: { id: Parameters<ToolDrawerProps['onAddTable']>[0]; label: string; desc: string }[] = [
      { id: 'basic', label: 'Tabela Académica 3×4', desc: 'Cabeçalho azul + linhas alternadas' },
      { id: 'grades', label: 'Pauta de Avaliação', desc: 'Disciplina, Teste, Exame, Média' },
      { id: 'schedule', label: 'Grelha Horária Compacta', desc: 'Segunda a Sexta por períodos' },
      { id: 'comparison', label: 'Matriz Comparativa', desc: 'Critério, Opção A e Opção B' },
    ];
    return (
      <div className="p-3.5 space-y-2.5">
        <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
          Inserir Tabela
        </h3>
        <p className="text-[11px] text-slate-500">
          Duplo clique numa célula para editar o texto directamente.
        </p>
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onAddTable(p.id)}
            className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] hover:border-[#0E4D8B] cursor-pointer"
          >
            <p className="text-xs font-semibold text-slate-900 dark:text-white">{p.label}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{p.desc}</p>
          </button>
        ))}
      </div>
    );
  }

  if (tab === 'charts') {
    const kinds: { id: ChartKind; label: string; desc: string }[] = [
      { id: 'bar', label: 'Gráfico de Barras', desc: 'Comparação por categorias' },
      { id: 'line', label: 'Gráfico de Linhas', desc: 'Evolução ao longo do tempo' },
      { id: 'pie', label: 'Gráfico Circular (Pizza)', desc: 'Proporção percentual' },
      { id: 'donut', label: 'Gráfico Donut', desc: 'Distribuição com total central' },
    ];
    return (
      <div className="p-3.5 space-y-2.5">
        <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
          Gráficos Estatísticos
        </h3>
        <p className="text-[11px] text-slate-500">
          Edite valores, rótulos e cores no painel de propriedades.
        </p>
        {kinds.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => onAddChart(k.id)}
            className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] hover:border-[#0E4D8B] cursor-pointer"
          >
            <p className="text-xs font-semibold text-slate-900 dark:text-white">{k.label}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{k.desc}</p>
          </button>
        ))}
      </div>
    );
  }

  if (tab === 'icons') {
    const q = iconSearch.trim().toLowerCase();
    const icons = EDITOR_ICONS.filter(
      (i) => !q || i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
    );
    return (
      <div className="p-3.5 space-y-3">
        <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
          Ícones Académicos ({icons.length})
        </h3>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={iconSearch}
            onChange={(e) => setIconSearch(e.target.value)}
            placeholder="Filtrar ícones..."
            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
          />
        </div>
        <div className="grid grid-cols-4 gap-2">
          {icons.map((ic) => (
            <button
              key={ic.id}
              type="button"
              title={ic.label}
              onClick={() => onAddIcon(ic.id, ic.label)}
              className="aspect-square rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A26] hover:border-[#0E4D8B] flex flex-col items-center justify-center gap-1 p-1 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 text-[#0E4D8B] dark:text-[#66A6E6]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {renderIconPrimitives(ic.paths)}
              </svg>
              <span className="text-[9px] text-slate-500 truncate max-w-full">{ic.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'images') {
    const gallery = [
      { src: ASSETS.heroCampus, label: 'Campus Universitário' },
      { src: ASSETS.coverCalculus, label: 'Caderno de Cálculo' },
      { src: ASSETS.coverLaw, label: 'Direito & Legislação' },
      { src: ASSETS.coverMedicine, label: 'Atlas de Medicina' },
    ];
    return (
      <div className="p-3.5 space-y-4">
        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white mb-2">
            Importar Imagem
          </h3>
          <label className="w-full py-5 px-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0E4D8B] flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors">
            <Upload size={20} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
            <span className="text-xs font-medium text-slate-800 dark:text-slate-100">
              Carregar do dispositivo
            </span>
            <span className="text-[10px] text-slate-500">PNG, JPG ou WebP (também pode arrastar para o canvas)</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadImageFile(file);
                e.currentTarget.value = '';
              }}
            />
          </label>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Galeria da Plataforma
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {gallery.map((g) => (
              <button
                key={g.label}
                type="button"
                onClick={() => onAddImageFromUrl(g.src, g.label)}
                className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-[#0E4D8B] text-left cursor-pointer"
              >
                <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img src={g.src} alt={g.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <p className="p-1.5 text-[10px] font-medium text-slate-700 dark:text-slate-300 truncate">{g.label}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'draw') {
    const tools: { id: ActiveCanvasTool; label: string; icon: React.ReactNode }[] = [
      { id: 'select', label: 'Seleccionar', icon: <MousePointer2 size={15} /> },
      { id: 'pen', label: 'Caneta', icon: <PenTool size={15} /> },
      { id: 'highlighter', label: 'Sublinhador', icon: <Highlighter size={15} /> },
      { id: 'eraser', label: 'Borracha', icon: <Eraser size={15} /> },
    ];
    return (
      <div className="p-3.5 space-y-4">
        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white mb-2">
            Desenho Livre
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {tools.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTool(t.id)}
                className={`h-10 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer ${
                  activeTool === t.id
                    ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]'
                    : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">Espessura</span>
            <span className="font-mono text-[11px] tabular-nums">{brushWidth} px</span>
          </div>
          <input
            type="range"
            min={2}
            max={24}
            value={brushWidth}
            onChange={(e) => onChangeBrushWidth(Number(e.target.value))}
            className="w-full accent-[#0E4D8B]"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-xs text-slate-600 dark:text-slate-300">Cor do traço</span>
          <div className="grid grid-cols-8 gap-1.5">
            {EDITOR_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChangeBrushColor(c)}
                className={`w-full aspect-square rounded border cursor-pointer ${
                  brushColor.toLowerCase() === c.toLowerCase()
                    ? 'border-[#0E4D8B] ring-2 ring-[#0E4D8B]/40'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Com a Caneta ou Sublinhador activo, desenhe directamente sobre a folha. Use a Borracha para clicar e apagar qualquer traço ou objecto.
        </p>
      </div>
    );
  }

  // Layers panel
  const reversed: EditorElement[] = [...page.elements].reverse();
  const anyGrouped = selectedIds.some((id) => page.elements.find((e) => e.id === id)?.groupId);

  return (
    <div className="p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
          Camadas ({page.elements.length})
        </h3>
        {(selectedIds.length > 1 || anyGrouped) && (
          <button
            type="button"
            onClick={onGroupToggle}
            className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6] inline-flex items-center gap-1 cursor-pointer"
          >
            {anyGrouped ? <Ungroup size={12} /> : <Group size={12} />}
            <span>{anyGrouped ? 'Desagrupar' : 'Agrupar'}</span>
          </button>
        )}
      </div>

      {reversed.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          Nenhum elemento nesta página. Adicione texto, formas ou um modelo.
        </p>
      ) : (
        <div className="space-y-1">
          {reversed.map((el) => {
            const active = selectedIds.includes(el.id);
            const protectedEl = role === 'estudante' && el.lockedByTeacher;
            return (
              <div
                key={el.id}
                onClick={() => onSelectIds([el.id])}
                className={`p-2 rounded-lg border flex items-center gap-1.5 text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
                    : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate flex items-center gap-1">
                    {el.lockedByTeacher && <Shield size={11} className="text-amber-600 shrink-0" />}
                    <span className="truncate">{el.name}</span>
                  </p>
                  <p className="text-[10px] text-slate-500 capitalize">
                    {el.type}{el.groupId ? ' · agrupado' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => onReorderLayer(el.id, 'up')} title="Subir camada" className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"><ArrowUp size={12} /></button>
                  <button type="button" onClick={() => onReorderLayer(el.id, 'down')} title="Descer camada" className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"><ArrowDown size={12} /></button>
                  <button type="button" onClick={() => onToggleLayerVisible(el.id)} title={el.visible ? 'Ocultar' : 'Mostrar'} className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer">
                    {el.visible ? <Eye size={12} /> : <EyeOff size={12} className="text-slate-400" />}
                  </button>
                  <button type="button" disabled={Boolean(protectedEl)} onClick={() => onToggleLayerLock(el.id)} title={el.locked ? 'Desbloquear' : 'Bloquear'} className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-35">
                    {el.locked ? <Lock size={12} className="text-amber-600" /> : <Unlock size={12} />}
                  </button>
                  <button type="button" onClick={() => onDuplicateLayer(el.id)} title="Duplicar" className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"><Copy size={12} /></button>
                  <button type="button" disabled={Boolean(protectedEl)} onClick={() => onDeleteLayer(el.id)} title="Eliminar" className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 cursor-pointer disabled:opacity-35"><Trash2 size={12} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
