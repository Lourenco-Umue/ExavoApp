import React from 'react';
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  AlignStartVertical,
  Bold,
  Group,
  Italic,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  Underline,
  Ungroup,
} from 'lucide-react';
import {
  ArrowHeadKind,
  ChartElement,
  ChartKind,
  ConnectorElement,
  ConnectorStyle,
  DEFAULT_IMAGE_CROP,
  DEFAULT_IMAGE_FILTERS,
  EDITOR_FONT_OPTIONS,
  EDITOR_PALETTE,
  EditorElement,
  EditorPage,
  EditorRole,
  IconElement,
  ImageElement,
  PAGE_PRESETS,
  PagePresetId,
  PathElement,
  ShapeElement,
  TableElement,
  TextElement,
  uid,
} from '../../data/editorTypes';

interface PropertiesPanelProps {
  page: EditorPage;
  selectedElements: EditorElement[];
  role: EditorRole;
  showGrid: boolean;
  snapEnabled: boolean;
  onToggleGrid: () => void;
  onToggleSnap: () => void;
  onUpdatePage: (patch: Partial<EditorPage>) => void;
  onApplyPagePreset: (presetId: PagePresetId) => void;
  onUpdateElement: (id: string, updater: (el: EditorElement) => EditorElement, commit?: boolean) => void;
  onAlignSelected: (mode: 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom') => void;
  onDistributeSelected: (axis: 'h' | 'v') => void;
  onGroupToggle: () => void;
  onReplaceImageFile: (id: string, file: File) => void;
  onCommitHistory: () => void;
}

function ColorSwatches({
  value,
  onChange,
  allowTransparent,
}: {
  value: string;
  onChange: (c: string) => void;
  allowTransparent?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value && value !== 'transparent' ? value : '#0E4D8B'}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-7 rounded border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent p-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 h-7 px-2 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-mono text-slate-800 dark:text-slate-100"
        />
        {allowTransparent && (
          <button
            type="button"
            onClick={() => onChange('transparent')}
            className="px-2 h-7 rounded-md border border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Nulo
          </button>
        )}
      </div>
      <div className="grid grid-cols-8 gap-1">
        {EDITOR_PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            aria-label={`Cor ${c}`}
            className={`w-full aspect-square rounded border cursor-pointer ${
              value.toLowerCase() === c.toLowerCase()
                ? 'border-[#0E4D8B] ring-1 ring-[#0E4D8B]'
                : 'border-slate-200 dark:border-slate-700'
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
    </div>
  );
}

function LabelRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {label}
      </span>
      {children}
    </div>
  );
}

export function PropertiesPanel({
  page,
  selectedElements,
  role,
  showGrid,
  snapEnabled,
  onToggleGrid,
  onToggleSnap,
  onUpdatePage,
  onApplyPagePreset,
  onUpdateElement,
  onAlignSelected,
  onDistributeSelected,
  onGroupToggle,
  onReplaceImageFile,
  onCommitHistory,
}: PropertiesPanelProps) {
  const single = selectedElements.length === 1 ? selectedElements[0] : null;
  const anyGrouped = selectedElements.some((e) => Boolean(e.groupId));

  // Page properties when nothing is selected
  if (selectedElements.length === 0) {
    return (
      <div className="p-4 space-y-5 text-xs">
        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
            Propriedades da Página
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {page.width} × {page.height} px · {page.elements.length} elementos
          </p>
        </div>

        <LabelRow label="Nome da página">
          <input
            type="text"
            value={page.name}
            onChange={(e) => onUpdatePage({ name: e.target.value })}
            className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
          />
        </LabelRow>

        <LabelRow label="Formato do documento">
          <div className="grid grid-cols-1 gap-1.5">
            {PAGE_PRESETS.map((preset) => {
              const active = page.width === preset.width && page.height === preset.height;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPagePreset(preset.id)}
                  className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
                      : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900 dark:text-white">{preset.label}</span>
                    <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                      {preset.width}×{preset.height}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </LabelRow>

        <LabelRow label="Dimensões personalizadas (px)">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={200}
              max={3000}
              value={page.width}
              onChange={(e) => onUpdatePage({ width: Math.max(200, Number(e.target.value) || 794) })}
              className="h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
              aria-label="Largura da página"
            />
            <input
              type="number"
              min={200}
              max={3000}
              value={page.height}
              onChange={(e) => onUpdatePage({ height: Math.max(200, Number(e.target.value) || 1123) })}
              className="h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
              aria-label="Altura da página"
            />
          </div>
        </LabelRow>

        <LabelRow label="Cor de fundo">
          <ColorSwatches
            value={page.backgroundColor}
            onChange={(c) => onUpdatePage({ backgroundColor: c })}
          />
        </LabelRow>

        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <label className="flex items-center justify-between cursor-pointer py-1">
            <span className="text-slate-700 dark:text-slate-300">Mostrar grelha auxiliar</span>
            <input type="checkbox" checked={showGrid} onChange={onToggleGrid} className="accent-[#0E4D8B]" />
          </label>
          <label className="flex items-center justify-between cursor-pointer py-1">
            <span className="text-slate-700 dark:text-slate-300">Guias e alinhamento automático</span>
            <input type="checkbox" checked={snapEnabled} onChange={onToggleSnap} className="accent-[#0E4D8B]" />
          </label>
        </div>
      </div>
    );
  }

  // Multi-selection properties
  if (selectedElements.length > 1) {
    return (
      <div className="p-4 space-y-5 text-xs">
        <div>
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white">
            Selecção Múltipla ({selectedElements.length})
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Alinhe, distribua ou agrupe os objectos seleccionados.
          </p>
        </div>

        <button
          type="button"
          onClick={onGroupToggle}
          className="w-full h-9 rounded-lg bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {anyGrouped ? <Ungroup size={14} /> : <Group size={14} />}
          <span>{anyGrouped ? 'Desagrupar elementos' : 'Agrupar elementos'}</span>
        </button>

        <LabelRow label="Alinhamento">
          <div className="grid grid-cols-6 gap-1">
            {[
              { id: 'left' as const, icon: <AlignStartVertical size={14} />, title: 'Esquerda' },
              { id: 'center-h' as const, icon: <AlignCenterHorizontal size={14} />, title: 'Centro H' },
              { id: 'right' as const, icon: <AlignEndVertical size={14} />, title: 'Direita' },
              { id: 'top' as const, icon: <AlignStartHorizontal size={14} />, title: 'Topo' },
              { id: 'center-v' as const, icon: <AlignCenterVertical size={14} />, title: 'Centro V' },
              { id: 'bottom' as const, icon: <AlignEndHorizontal size={14} />, title: 'Base' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                title={b.title}
                onClick={() => onAlignSelected(b.id)}
                className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                {b.icon}
              </button>
            ))}
          </div>
        </LabelRow>

        {selectedElements.length >= 3 && (
          <LabelRow label="Distribuir igualmente">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onDistributeSelected('h')}
                className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium cursor-pointer"
              >
                Horizontalmente
              </button>
              <button
                type="button"
                onClick={() => onDistributeSelected('v')}
                className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium cursor-pointer"
              >
                Verticalmente
              </button>
            </div>
          </LabelRow>
        )}
      </div>
    );
  }

  // Single selected element
  const el = single!;
  const lockedByTeacher = role === 'estudante' && Boolean(el.lockedByTeacher);

  const patch = (partial: Partial<EditorElement>, commit = true) => {
    if (lockedByTeacher) return;
    onUpdateElement(el.id, (prev) => ({ ...prev, ...partial } as EditorElement), commit);
  };

  return (
    <div className="p-4 space-y-4 text-xs">
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <h3 className="text-xs font-display font-bold text-slate-900 dark:text-white truncate">
            {el.name}
          </h3>
          <p className="text-[11px] text-slate-500 capitalize">
            {el.type === 'text'
              ? 'Texto'
              : el.type === 'shape'
              ? 'Forma'
              : el.type === 'image'
              ? 'Imagem'
              : el.type === 'table'
              ? 'Tabela'
              : el.type === 'chart'
              ? 'Gráfico'
              : el.type === 'icon'
              ? 'Ícone'
              : el.type === 'connector'
              ? 'Conector'
              : 'Desenho'}
          </p>
        </div>
        {role === 'professor' && (
          <button
            type="button"
            title="Proteger elemento como modelo institucional"
            onClick={() =>
              onUpdateElement(
                el.id,
                (prev) => ({ ...prev, lockedByTeacher: !prev.lockedByTeacher }),
                true
              )
            }
            className={`px-2 py-1 rounded-md border text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0 ${
              el.lockedByTeacher
                ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Shield size={11} />
            <span>{el.lockedByTeacher ? 'Protegido' : 'Proteger'}</span>
          </button>
        )}
      </div>

      {lockedByTeacher && (
        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200">
          Elemento protegido pelo docente neste modelo. Mude para modo Professor ou duplique o projecto para personalizar.
        </div>
      )}

      {/* Quick align to page */}
      <LabelRow label="Alinhar à página">
        <div className="grid grid-cols-6 gap-1">
          {[
            { id: 'left' as const, icon: <AlignStartVertical size={13} />, title: 'Esquerda' },
            { id: 'center-h' as const, icon: <AlignCenterHorizontal size={13} />, title: 'Centro H' },
            { id: 'right' as const, icon: <AlignEndVertical size={13} />, title: 'Direita' },
            { id: 'top' as const, icon: <AlignStartHorizontal size={13} />, title: 'Topo' },
            { id: 'center-v' as const, icon: <AlignCenterVertical size={13} />, title: 'Centro V' },
            { id: 'bottom' as const, icon: <AlignEndHorizontal size={13} />, title: 'Base' },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              title={b.title}
              disabled={lockedByTeacher}
              onClick={() => onAlignSelected(b.id)}
              className="h-7 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              {b.icon}
            </button>
          ))}
        </div>
      </LabelRow>

      {/* Geometry */}
      <div className="grid grid-cols-2 gap-2">
        <LabelRow label="X / Y">
          <div className="grid grid-cols-2 gap-1">
            <input
              type="number"
              disabled={lockedByTeacher}
              value={el.x}
              onChange={(e) => patch({ x: Number(e.target.value) || 0 }, false)}
              onBlur={onCommitHistory}
              className="h-7 px-2 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
            />
            <input
              type="number"
              disabled={lockedByTeacher}
              value={el.y}
              onChange={(e) => patch({ y: Number(e.target.value) || 0 }, false)}
              onBlur={onCommitHistory}
              className="h-7 px-2 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
            />
          </div>
        </LabelRow>
        <LabelRow label="L / A">
          <div className="grid grid-cols-2 gap-1">
            <input
              type="number"
              min={12}
              disabled={lockedByTeacher}
              value={el.width}
              onChange={(e) => patch({ width: Math.max(12, Number(e.target.value) || 12) }, false)}
              onBlur={onCommitHistory}
              className="h-7 px-2 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
            />
            <input
              type="number"
              min={12}
              disabled={lockedByTeacher}
              value={el.height}
              onChange={(e) => patch({ height: Math.max(12, Number(e.target.value) || 12) }, false)}
              onBlur={onCommitHistory}
              className="h-7 px-2 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
            />
          </div>
        </LabelRow>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <LabelRow label={`Rotação (${el.rotation}°)`}>
          <input
            type="range"
            min={0}
            max={360}
            disabled={lockedByTeacher}
            value={el.rotation}
            onChange={(e) => patch({ rotation: Number(e.target.value) }, false)}
            onMouseUp={onCommitHistory}
            className="w-full accent-[#0E4D8B]"
          />
        </LabelRow>
        <LabelRow label={`Opacidade (${Math.round(el.opacity * 100)}%)`}>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            disabled={lockedByTeacher}
            value={el.opacity}
            onChange={(e) => patch({ opacity: Number(e.target.value) }, false)}
            onMouseUp={onCommitHistory}
            className="w-full accent-[#0E4D8B]"
          />
        </LabelRow>
      </div>

      {/* TEXT Inspector */}
      {el.type === 'text' && (() => {
        const t = el as TextElement;
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <LabelRow label="Conteúdo do texto">
              <textarea
                rows={3}
                disabled={lockedByTeacher}
                value={t.text}
                onChange={(e) => patch({ text: e.target.value }, false)}
                onBlur={onCommitHistory}
                className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </LabelRow>
            <LabelRow label="Tipo de letra">
              <select
                disabled={lockedByTeacher}
                value={t.fontFamily}
                onChange={(e) => patch({ fontFamily: e.target.value })}
                className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              >
                {EDITOR_FONT_OPTIONS.map((f) => (
                  <option key={f.label} value={f.value}>{f.label}</option>
                ))}
              </select>
            </LabelRow>
            <div className="grid grid-cols-2 gap-2">
              <LabelRow label="Tamanho (px)">
                <input
                  type="number"
                  min={8}
                  max={140}
                  disabled={lockedByTeacher}
                  value={t.fontSize}
                  onChange={(e) => patch({ fontSize: Math.max(8, Number(e.target.value) || 14) })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                />
              </LabelRow>
              <LabelRow label="Entrelinha">
                <input
                  type="number"
                  step={0.05}
                  min={0.9}
                  max={3}
                  disabled={lockedByTeacher}
                  value={t.lineHeight}
                  onChange={(e) => patch({ lineHeight: Math.max(0.9, Number(e.target.value) || 1.3) })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                />
              </LabelRow>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={lockedByTeacher}
                onClick={() => patch({ fontWeight: t.fontWeight >= 700 ? 400 : 700 })}
                className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer ${t.fontWeight >= 700 ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]' : 'border-slate-200 dark:border-slate-700'}`}
                title="Negrito"
              >
                <Bold size={13} />
              </button>
              <button
                type="button"
                disabled={lockedByTeacher}
                onClick={() => patch({ fontStyle: t.fontStyle === 'italic' ? 'normal' : 'italic' })}
                className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer ${t.fontStyle === 'italic' ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]' : 'border-slate-200 dark:border-slate-700'}`}
                title="Itálico"
              >
                <Italic size={13} />
              </button>
              <button
                type="button"
                disabled={lockedByTeacher}
                onClick={() => patch({ textDecoration: t.textDecoration === 'underline' ? 'none' : 'underline' })}
                className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer ${t.textDecoration === 'underline' ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]' : 'border-slate-200 dark:border-slate-700'}`}
                title="Sublinhado"
              >
                <Underline size={13} />
              </button>
              <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1" />
              {(['left', 'center', 'right'] as const).map((al) => (
                <button
                  key={al}
                  type="button"
                  disabled={lockedByTeacher}
                  onClick={() => patch({ textAlign: al })}
                  className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer ${t.textAlign === al ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]' : 'border-slate-200 dark:border-slate-700'}`}
                >
                  {al === 'left' ? <AlignLeft size={13} /> : al === 'center' ? <AlignCenter size={13} /> : <AlignRight size={13} />}
                </button>
              ))}
            </div>
            <LabelRow label="Cor do texto">
              <ColorSwatches value={t.color} onChange={(c) => patch({ color: c })} />
            </LabelRow>
            <LabelRow label="Fundo do bloco de texto">
              <ColorSwatches
                value={t.backgroundColor || 'transparent'}
                onChange={(c) => patch({ backgroundColor: c })}
                allowTransparent
              />
            </LabelRow>
          </div>
        );
      })()}

      {/* SHAPE Inspector */}
      {el.type === 'shape' && (() => {
        const s = el as ShapeElement;
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            {s.shape !== 'line' && (
              <LabelRow label="Preenchimento">
                <ColorSwatches value={s.fill} onChange={(c) => patch({ fill: c })} allowTransparent />
              </LabelRow>
            )}
            <LabelRow label="Contorno">
              <ColorSwatches value={s.stroke} onChange={(c) => patch({ stroke: c })} allowTransparent />
            </LabelRow>
            <div className="grid grid-cols-2 gap-2">
              <LabelRow label="Espessura (px)">
                <input
                  type="number"
                  min={0}
                  max={24}
                  disabled={lockedByTeacher}
                  value={s.strokeWidth}
                  onChange={(e) => patch({ strokeWidth: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                />
              </LabelRow>
              {(s.shape === 'rect' || s.shape === 'rounded-rect') && (
                <LabelRow label="Raio cantos">
                  <input
                    type="number"
                    min={0}
                    max={120}
                    disabled={lockedByTeacher}
                    value={s.cornerRadius ?? 0}
                    onChange={(e) => patch({ cornerRadius: Math.max(0, Number(e.target.value) || 0) })}
                    className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                  />
                </LabelRow>
              )}
            </div>
            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" disabled={lockedByTeacher} checked={Boolean(s.dashed)} onChange={(e) => patch({ dashed: e.target.checked })} className="accent-[#0E4D8B]" />
                <span>Tracejado</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" disabled={lockedByTeacher} checked={Boolean(s.shadow)} onChange={(e) => patch({ shadow: e.target.checked })} className="accent-[#0E4D8B]" />
                <span>Sombra</span>
              </label>
            </div>
          </div>
        );
      })()}

      {/* IMAGE Inspector (Crop & Live Filters) */}
      {el.type === 'image' && (() => {
        const img = el as ImageElement;
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <label className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center font-medium cursor-pointer">
              Substituir imagem
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onReplaceImageFile(img.id, file);
                  e.currentTarget.value = '';
                }}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <LabelRow label="Ajuste">
                <select
                  value={img.fit}
                  onChange={(e) => patch({ fit: e.target.value as 'cover' | 'contain' })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option value="cover">Preencher</option>
                  <option value="contain">Conter</option>
                </select>
              </LabelRow>
              <LabelRow label="Cantos (px)">
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={img.borderRadius}
                  onChange={(e) => patch({ borderRadius: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                />
              </LabelRow>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800 dark:text-slate-100">Recorte (Crop)</span>
                <button
                  type="button"
                  onClick={() => patch({ crop: { ...DEFAULT_IMAGE_CROP } })}
                  className="text-[10px] text-[#0E4D8B] dark:text-[#66A6E6] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={10} /> Repor
                </button>
              </div>
              {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                <div key={side} className="flex items-center gap-2">
                  <span className="w-14 text-[11px] text-slate-500 capitalize">
                    {side === 'top' ? 'Topo' : side === 'right' ? 'Direita' : side === 'bottom' ? 'Base' : 'Esquerda'}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={0.4}
                    step={0.01}
                    value={img.crop[side]}
                    onChange={(e) =>
                      patch({ crop: { ...img.crop, [side]: Number(e.target.value) } }, false)
                    }
                    onMouseUp={onCommitHistory}
                    className="flex-1 accent-[#0E4D8B]"
                  />
                  <span className="w-8 text-right font-mono text-[10px] text-slate-500 tabular-nums">
                    {Math.round(img.crop[side] * 100)}%
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800 dark:text-slate-100">Filtros</span>
                <button
                  type="button"
                  onClick={() => patch({ filters: { ...DEFAULT_IMAGE_FILTERS } })}
                  className="text-[10px] text-[#0E4D8B] dark:text-[#66A6E6] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={10} /> Repor
                </button>
              </div>
              {[
                { key: 'brightness' as const, label: 'Brilho', min: 30, max: 180 },
                { key: 'contrast' as const, label: 'Contraste', min: 40, max: 200 },
                { key: 'saturation' as const, label: 'Saturação', min: 0, max: 200 },
                { key: 'grayscale' as const, label: 'P&B', min: 0, max: 100 },
                { key: 'sepia' as const, label: 'Sépia', min: 0, max: 100 },
                { key: 'blur' as const, label: 'Desfoque', min: 0, max: 10 },
              ].map((f) => (
                <div key={f.key} className="flex items-center gap-2">
                  <span className="w-16 text-[11px] text-slate-500">{f.label}</span>
                  <input
                    type="range"
                    min={f.min}
                    max={f.max}
                    value={img.filters[f.key]}
                    onChange={(e) =>
                      patch({ filters: { ...img.filters, [f.key]: Number(e.target.value) } }, false)
                    }
                    onMouseUp={onCommitHistory}
                    className="flex-1 accent-[#0E4D8B]"
                  />
                  <span className="w-9 text-right font-mono text-[10px] text-slate-500 tabular-nums">
                    {img.filters[f.key]}{f.key === 'blur' ? 'px' : '%'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* TABLE Inspector */}
      {el.type === 'table' && (() => {
        const tb = el as TableElement;
        const addRow = () => {
          const cols = tb.rows[0]?.length || 3;
          patch({ rows: [...tb.rows, Array(cols).fill('—')] });
        };
        const removeRow = () => {
          if (tb.rows.length <= 2) return;
          patch({ rows: tb.rows.slice(0, -1) });
        };
        const addCol = () => {
          patch({ rows: tb.rows.map((r, i) => [...r, i === 0 ? `Col ${r.length + 1}` : '—']) });
        };
        const removeCol = () => {
          if ((tb.rows[0]?.length || 0) <= 2) return;
          patch({ rows: tb.rows.map((r) => r.slice(0, -1)) });
        };
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <p className="text-[11px] text-slate-500">
              Duplo clique em qualquer célula no canvas para editar directamente.
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={addRow} className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">+ Linha</button>
              <button type="button" onClick={removeRow} className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">- Linha</button>
              <button type="button" onClick={addCol} className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">+ Coluna</button>
              <button type="button" onClick={removeCol} className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">- Coluna</button>
            </div>
            <LabelRow label="Cor do cabeçalho">
              <ColorSwatches value={tb.headerBg} onChange={(c) => patch({ headerBg: c })} />
            </LabelRow>
            <LabelRow label="Tamanho da fonte">
              <input
                type="number"
                min={9}
                max={24}
                value={tb.fontSize}
                onChange={(e) => patch({ fontSize: Math.max(9, Number(e.target.value) || 12) })}
                className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs"
              />
            </LabelRow>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={tb.headerRow} onChange={(e) => patch({ headerRow: e.target.checked })} className="accent-[#0E4D8B]" />
              <span>Destacar primeira linha</span>
            </label>
          </div>
        );
      })()}

      {/* CHART Inspector */}
      {el.type === 'chart' && (() => {
        const ch = el as ChartElement;
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <LabelRow label="Tipo de gráfico">
              <div className="grid grid-cols-4 gap-1">
                {(['bar', 'line', 'pie', 'donut'] as ChartKind[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => patch({ chartKind: k })}
                    className={`h-8 rounded-lg border text-[11px] font-medium cursor-pointer ${ch.chartKind === k ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]' : 'border-slate-200 dark:border-slate-700'}`}
                  >
                    {k === 'bar' ? 'Barras' : k === 'line' ? 'Linha' : k === 'pie' ? 'Pizza' : 'Donut'}
                  </button>
                ))}
              </div>
            </LabelRow>
            <LabelRow label="Título">
              <input
                type="text"
                value={ch.title}
                onChange={(e) => patch({ title: e.target.value }, false)}
                onBlur={onCommitHistory}
                className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </LabelRow>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={ch.showValues} onChange={(e) => patch({ showValues: e.target.checked })} className="accent-[#0E4D8B]" />
                <span>Valores</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={ch.showLegend} onChange={(e) => patch({ showLegend: e.target.checked })} className="accent-[#0E4D8B]" />
                <span>Legenda</span>
              </label>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500">Séries de dados</span>
                <button
                  type="button"
                  onClick={() =>
                    patch({
                      data: [
                        ...ch.data,
                        { id: uid('d'), label: `Item ${ch.data.length + 1}`, value: 12, color: EDITOR_PALETTE[ch.data.length % EDITOR_PALETTE.length] },
                      ],
                    })
                  }
                  className="text-[11px] text-[#0E4D8B] dark:text-[#66A6E6] inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus size={12} /> Adicionar
                </button>
              </div>
              {ch.data.map((d, idx) => (
                <div key={d.id} className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={d.color}
                    onChange={(e) => {
                      const next = ch.data.map((item, i) => (i === idx ? { ...item, color: e.target.value } : item));
                      patch({ data: next });
                    }}
                    className="w-6 h-7 rounded border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent p-0 shrink-0"
                  />
                  <input
                    type="text"
                    value={d.label}
                    onChange={(e) => {
                      const next = ch.data.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item));
                      patch({ data: next }, false);
                    }}
                    onBlur={onCommitHistory}
                    className="flex-1 min-w-0 h-7 px-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px]"
                  />
                  <input
                    type="number"
                    value={d.value}
                    onChange={(e) => {
                      const next = ch.data.map((item, i) => (i === idx ? { ...item, value: Number(e.target.value) || 0 } : item));
                      patch({ data: next }, false);
                    }}
                    onBlur={onCommitHistory}
                    className="w-14 h-7 px-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-[11px] text-right"
                  />
                  {ch.data.length > 1 && (
                    <button
                      type="button"
                      onClick={() => patch({ data: ch.data.filter((_, i) => i !== idx) })}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* CONNECTOR Inspector */}
      {el.type === 'connector' && (() => {
        const cn = el as ConnectorElement;
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <LabelRow label="Estilo da linha">
              <div className="grid grid-cols-3 gap-1">
                {(['straight', 'curved', 'elbow'] as ConnectorStyle[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => patch({ style: st })}
                    className={`h-8 rounded-lg border text-[11px] cursor-pointer ${cn.style === st ? 'bg-[#0E4D8B] text-white border-[#0E4D8B]' : 'border-slate-200 dark:border-slate-700'}`}
                  >
                    {st === 'straight' ? 'Recta' : st === 'curved' ? 'Curva' : 'Ângulo'}
                  </button>
                ))}
              </div>
            </LabelRow>
            <LabelRow label="Direcção">
              <select
                value={cn.direction}
                onChange={(e) => patch({ direction: e.target.value as ConnectorElement['direction'] })}
                className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="lr">Esquerda → Direita</option>
                <option value="rl">Direita → Esquerda</option>
                <option value="tb">Cima → Baixo</option>
                <option value="bt">Baixo → Cima</option>
                <option value="tl-br">Diagonal ↘</option>
                <option value="bl-tr">Diagonal ↗</option>
              </select>
            </LabelRow>
            <div className="grid grid-cols-2 gap-2">
              <LabelRow label="Ponta inicial">
                <select
                  value={cn.startHead}
                  onChange={(e) => patch({ startHead: e.target.value as ArrowHeadKind })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option value="none">Nenhuma</option>
                  <option value="arrow">Seta</option>
                  <option value="circle">Círculo</option>
                  <option value="diamond">Losango</option>
                </select>
              </LabelRow>
              <LabelRow label="Ponta final">
                <select
                  value={cn.endHead}
                  onChange={(e) => patch({ endHead: e.target.value as ArrowHeadKind })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option value="none">Nenhuma</option>
                  <option value="arrow">Seta</option>
                  <option value="circle">Círculo</option>
                  <option value="diamond">Losango</option>
                </select>
              </LabelRow>
            </div>
            <LabelRow label="Cor">
              <ColorSwatches value={cn.stroke} onChange={(c) => patch({ stroke: c })} />
            </LabelRow>
            <div className="grid grid-cols-2 gap-2 items-end">
              <LabelRow label="Espessura">
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={cn.strokeWidth}
                  onChange={(e) => patch({ strokeWidth: Math.max(1, Number(e.target.value) || 2) })}
                  className="w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                />
              </LabelRow>
              <label className="flex items-center gap-1.5 h-8 cursor-pointer">
                <input type="checkbox" checked={Boolean(cn.dashed)} onChange={(e) => patch({ dashed: e.target.checked })} className="accent-[#0E4D8B]" />
                <span>Tracejado</span>
              </label>
            </div>
          </div>
        );
      })()}

      {/* ICON Inspector */}
      {el.type === 'icon' && (() => {
        const ic = el as IconElement;
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <LabelRow label="Cor do ícone">
              <ColorSwatches value={ic.color} onChange={(c) => patch({ color: c })} />
            </LabelRow>
            <LabelRow label={`Espessura do traço (${ic.strokeWidth})`}>
              <input
                type="range"
                min={1}
                max={3.5}
                step={0.1}
                value={ic.strokeWidth}
                onChange={(e) => patch({ strokeWidth: Number(e.target.value) }, false)}
                onMouseUp={onCommitHistory}
                className="w-full accent-[#0E4D8B]"
              />
            </LabelRow>
          </div>
        );
      })()}

      {/* FREEHAND PATH Inspector */}
      {el.type === 'path' && (() => {
        const pt = el as PathElement;
        return (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <LabelRow label="Cor do traço">
              <ColorSwatches value={pt.stroke} onChange={(c) => patch({ stroke: c })} />
            </LabelRow>
            <LabelRow label={`Espessura (${pt.strokeWidth}px)`}>
              <input
                type="range"
                min={1}
                max={40}
                value={pt.strokeWidth}
                onChange={(e) => patch({ strokeWidth: Number(e.target.value) }, false)}
                onMouseUp={onCommitHistory}
                className="w-full accent-[#0E4D8B]"
              />
            </LabelRow>
          </div>
        );
      })()}
    </div>
  );
}
