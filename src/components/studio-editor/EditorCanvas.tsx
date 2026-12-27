import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Group,
  Lock,
  Trash2,
  Ungroup,
  Unlock,
} from 'lucide-react';
import {
  ActiveCanvasTool,
  EditorElement,
  EditorPage,
  EditorRole,
  PathElement,
  PathPoint,
  SnapGuide,
  TableElement,
  TextElement,
  uid,
} from '../../data/editorTypes';
import { ElementSvgNode } from './ElementRenderer';
import { buildFreehandPathD } from '../../services/editorExport';

type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface InteractionState {
  mode: 'move' | 'resize' | 'rotate' | 'marquee' | 'pan' | 'draw';
  startClientX: number;
  startClientY: number;
  startCanvasX: number;
  startCanvasY: number;
  initialElements: Record<string, { x: number; y: number; width: number; height: number; rotation: number }>;
  handle?: ResizeHandle;
  targetId?: string;
  centerX?: number;
  centerY?: number;
  startAngle?: number;
  marquee?: { x1: number; y1: number; x2: number; y2: number };
  startPanX?: number;
  startPanY?: number;
  drawPoints?: PathPoint[];
  moved?: boolean;
}

interface EditorCanvasProps {
  page: EditorPage;
  selectedIds: string[];
  onSelectIds: (ids: string[]) => void;
  zoom: number;
  onChangeZoom: (z: number) => void;
  showGrid: boolean;
  snapEnabled: boolean;
  activeTool: ActiveCanvasTool;
  brushColor: string;
  brushWidth: number;
  role: EditorRole;
  onUpdateElements: (updater: (els: EditorElement[]) => EditorElement[], recordHistory?: boolean) => void;
  onCommitHistory: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onToggleLock: () => void;
  onGroupToggle: () => void;
  onDropImageFile: (file: File, canvasX: number, canvasY: number) => void;
  showToast: (msg: string) => void;
}

const SNAP_THRESHOLD = 6;

export function EditorCanvas({
  page,
  selectedIds,
  onSelectIds,
  zoom,
  onChangeZoom,
  showGrid,
  snapEnabled,
  activeTool,
  brushColor,
  brushWidth,
  role,
  onUpdateElements,
  onCommitHistory,
  onDuplicateSelected,
  onDeleteSelected,
  onBringForward,
  onSendBackward,
  onToggleLock,
  onGroupToggle,
  onDropImageFile,
  showToast,
}: EditorCanvasProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const interactionRef = useRef<InteractionState | null>(null);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [guides, setGuides] = useState<SnapGuide[]>([]);
  const [marqueeRect, setMarqueeRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [draftPath, setDraftPath] = useState<PathPoint[] | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editingCell, setEditingCell] = useState<{ elId: string; r: number; c: number } | null>(null);
  const [spacePressed, setSpacePressed] = useState(false);

  // Track Spacebar for quick Hand panning
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        setSpacePressed(true);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  // Reset pan when page changes
  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setEditingTextId(null);
    setEditingCell(null);
  }, [page.id]);

  const effectiveTool: ActiveCanvasTool = spacePressed ? 'hand' : activeTool;

  const clientToCanvas = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scaleX = page.width / rect.width;
    const scaleY = page.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const isLockedForCurrentRole = (el: EditorElement) =>
    el.locked || (role === 'estudante' && Boolean(el.lockedByTeacher));

  const expandGroupIds = (baseIds: string[]): string[] => {
    const set = new Set<string>(baseIds);
    const groupIds = new Set<string>();
    for (const el of page.elements) {
      if (set.has(el.id) && el.groupId) groupIds.add(el.groupId);
    }
    if (groupIds.size > 0) {
      for (const el of page.elements) {
        if (el.groupId && groupIds.has(el.groupId)) set.add(el.id);
      }
    }
    return Array.from(set);
  };

  const computeSnap = (
    movingIds: Set<string>,
    proposedX: number,
    proposedY: number,
    boxW: number,
    boxH: number
  ) => {
    if (!snapEnabled) return { dx: 0, dy: 0, guides: [] as SnapGuide[] };

    const xTargets: number[] = [0, page.width / 2, page.width];
    const yTargets: number[] = [0, page.height / 2, page.height];

    for (const el of page.elements) {
      if (!el.visible || movingIds.has(el.id)) continue;
      xTargets.push(el.x, el.x + el.width / 2, el.x + el.width);
      yTargets.push(el.y, el.y + el.height / 2, el.y + el.height);
    }

    const myXs = [proposedX, proposedX + boxW / 2, proposedX + boxW];
    const myYs = [proposedY, proposedY + boxH / 2, proposedY + boxH];

    let bestDx = 0;
    let minAbsX = SNAP_THRESHOLD + 1;
    let snapLineX: number | null = null;
    for (const mx of myXs) {
      for (const tx of xTargets) {
        const diff = tx - mx;
        if (Math.abs(diff) < minAbsX) {
          minAbsX = Math.abs(diff);
          bestDx = diff;
          snapLineX = tx;
        }
      }
    }

    let bestDy = 0;
    let minAbsY = SNAP_THRESHOLD + 1;
    let snapLineY: number | null = null;
    for (const my of myYs) {
      for (const ty of yTargets) {
        const diff = ty - my;
        if (Math.abs(diff) < minAbsY) {
          minAbsY = Math.abs(diff);
          bestDy = diff;
          snapLineY = ty;
        }
      }
    }

    const activeGuides: SnapGuide[] = [];
    if (snapLineX !== null) activeGuides.push({ orientation: 'v', position: snapLineX });
    if (snapLineY !== null) activeGuides.push({ orientation: 'h', position: snapLineY });

    return { dx: bestDx, dy: bestDy, guides: activeGuides };
  };

  const handleViewportWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      onChangeZoom(Math.min(2.5, Math.max(0.2, Number((zoom + delta).toFixed(2)))));
    }
  };

  const snapshotSelected = (ids: string[]) => {
    const snap: InteractionState['initialElements'] = {};
    for (const el of page.elements) {
      if (ids.includes(el.id)) {
        snap[el.id] = { x: el.x, y: el.y, width: el.width, height: el.height, rotation: el.rotation };
      }
    }
    return snap;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setEditingTextId(null);
    setEditingCell(null);

    if (effectiveTool === 'hand') {
      interactionRef.current = {
        mode: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: 0,
        startCanvasY: 0,
        initialElements: {},
        startPanX: pan.x,
        startPanY: pan.y,
      };
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      return;
    }

    const pt = clientToCanvas(e.clientX, e.clientY);

    if (effectiveTool === 'pen' || effectiveTool === 'highlighter') {
      interactionRef.current = {
        mode: 'draw',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        initialElements: {},
        drawPoints: [pt],
      };
      setDraftPath([pt]);
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      return;
    }

    // Start marquee selection on empty page
    onSelectIds([]);
    interactionRef.current = {
      mode: 'marquee',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCanvasX: pt.x,
      startCanvasY: pt.y,
      initialElements: {},
      marquee: { x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y },
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handleElementPointerDown = (e: React.PointerEvent, el: EditorElement) => {
    e.stopPropagation();
    if (effectiveTool === 'hand') {
      interactionRef.current = {
        mode: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: 0,
        startCanvasY: 0,
        initialElements: {},
        startPanX: pan.x,
        startPanY: pan.y,
      };
      svgRef.current?.setPointerCapture(e.pointerId);
      return;
    }

    if (effectiveTool === 'eraser') {
      if (isLockedForCurrentRole(el)) {
        showToast('Elemento bloqueado. Desbloqueie para apagar.');
        return;
      }
      onUpdateElements((els) => els.filter((item) => item.id !== el.id), true);
      onSelectIds([]);
      return;
    }

    if (effectiveTool === 'pen' || effectiveTool === 'highlighter') {
      const pt = clientToCanvas(e.clientX, e.clientY);
      interactionRef.current = {
        mode: 'draw',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        initialElements: {},
        drawPoints: [pt],
      };
      setDraftPath([pt]);
      svgRef.current?.setPointerCapture(e.pointerId);
      return;
    }

    let nextIds: string[];
    if (e.shiftKey) {
      const exists = selectedIds.includes(el.id);
      nextIds = exists
        ? selectedIds.filter((id) => id !== el.id)
        : expandGroupIds([...selectedIds, el.id]);
    } else if (selectedIds.includes(el.id)) {
      nextIds = expandGroupIds(selectedIds);
    } else {
      nextIds = expandGroupIds([el.id]);
    }
    onSelectIds(nextIds);

    const hasLocked = page.elements.some((item) => nextIds.includes(item.id) && isLockedForCurrentRole(item));
    if (hasLocked) return;

    const pt = clientToCanvas(e.clientX, e.clientY);
    interactionRef.current = {
      mode: 'move',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCanvasX: pt.x,
      startCanvasY: pt.y,
      initialElements: snapshotSelected(nextIds),
      moved: false,
    };
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handleResizePointerDown = (e: React.PointerEvent, el: EditorElement, handle: ResizeHandle) => {
    e.stopPropagation();
    if (isLockedForCurrentRole(el)) return;
    const pt = clientToCanvas(e.clientX, e.clientY);
    interactionRef.current = {
      mode: 'resize',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCanvasX: pt.x,
      startCanvasY: pt.y,
      handle,
      targetId: el.id,
      initialElements: snapshotSelected([el.id]),
      moved: false,
    };
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handleRotatePointerDown = (e: React.PointerEvent, el: EditorElement) => {
    e.stopPropagation();
    if (isLockedForCurrentRole(el)) return;
    const pt = clientToCanvas(e.clientX, e.clientY);
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const startAngle = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI;
    interactionRef.current = {
      mode: 'rotate',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCanvasX: pt.x,
      startCanvasY: pt.y,
      targetId: el.id,
      centerX: cx,
      centerY: cy,
      startAngle,
      initialElements: snapshotSelected([el.id]),
      moved: false,
    };
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const st = interactionRef.current;
    if (!st) return;

    if (st.mode === 'pan') {
      setPan({
        x: (st.startPanX || 0) + (e.clientX - st.startClientX),
        y: (st.startPanY || 0) + (e.clientY - st.startClientY),
      });
      return;
    }

    const pt = clientToCanvas(e.clientX, e.clientY);

    if (st.mode === 'draw' && st.drawPoints) {
      const last = st.drawPoints[st.drawPoints.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 2.5) {
        st.drawPoints.push(pt);
        setDraftPath([...st.drawPoints]);
      }
      return;
    }

    if (st.mode === 'marquee' && st.marquee) {
      st.marquee.x2 = pt.x;
      st.marquee.y2 = pt.y;
      setMarqueeRect({
        x: Math.min(st.marquee.x1, pt.x),
        y: Math.min(st.marquee.y1, pt.y),
        w: Math.abs(pt.x - st.marquee.x1),
        h: Math.abs(pt.y - st.marquee.y1),
      });
      return;
    }

    if (st.mode === 'move') {
      const rawDx = pt.x - st.startCanvasX;
      const rawDy = pt.y - st.startCanvasY;
      if (Math.abs(rawDx) > 0.5 || Math.abs(rawDy) > 0.5) st.moved = true;

      const movingIds = new Set(Object.keys(st.initialElements));
      const vals = Object.values(st.initialElements);
      if (vals.length === 0) return;

      const minX = Math.min(...vals.map((v) => v.x));
      const minY = Math.min(...vals.map((v) => v.y));
      const maxX = Math.max(...vals.map((v) => v.x + v.width));
      const maxY = Math.max(...vals.map((v) => v.y + v.height));

      const snap = computeSnap(movingIds, minX + rawDx, minY + rawDy, maxX - minX, maxY - minY);
      setGuides(snap.guides);

      onUpdateElements(
        (els) =>
          els.map((el) => {
            const init = st.initialElements[el.id];
            if (!init) return el;
            return {
              ...el,
              x: Math.round(init.x + rawDx + snap.dx),
              y: Math.round(init.y + rawDy + snap.dy),
            };
          }),
        false
      );
      return;
    }

    if (st.mode === 'resize' && st.targetId && st.handle) {
      const init = st.initialElements[st.targetId];
      if (!init) return;
      const dx = pt.x - st.startCanvasX;
      const dy = pt.y - st.startCanvasY;
      st.moved = true;

      let { x, y, width, height } = init;
      const minSize = 20;
      const h = st.handle;

      if (h.includes('e')) width = Math.max(minSize, init.width + dx);
      if (h.includes('s')) height = Math.max(minSize, init.height + dy);
      if (h.includes('w')) {
        const nextW = Math.max(minSize, init.width - dx);
        x = init.x + (init.width - nextW);
        width = nextW;
      }
      if (h.includes('n')) {
        const nextH = Math.max(minSize, init.height - dy);
        y = init.y + (init.height - nextH);
        height = nextH;
      }

      if (e.shiftKey && ['nw', 'ne', 'sw', 'se'].includes(h)) {
        const aspect = init.width / Math.max(1, init.height);
        height = width / aspect;
      }

      onUpdateElements(
        (els) =>
          els.map((el) =>
            el.id === st.targetId
              ? { ...el, x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }
              : el
          ),
        false
      );
      return;
    }

    if (st.mode === 'rotate' && st.targetId && st.centerX !== undefined && st.centerY !== undefined && st.startAngle !== undefined) {
      const init = st.initialElements[st.targetId];
      if (!init) return;
      st.moved = true;
      const curAngle = (Math.atan2(pt.y - st.centerY, pt.x - st.centerX) * 180) / Math.PI;
      let nextRot = init.rotation + (curAngle - st.startAngle);
      if (e.shiftKey) nextRot = Math.round(nextRot / 15) * 15;
      nextRot = Math.round(((nextRot % 360) + 360) % 360);

      onUpdateElements(
        (els) => els.map((el) => (el.id === st.targetId ? { ...el, rotation: nextRot } : el)),
        false
      );
    }
  };

  const handlePointerUp = () => {
    const st = interactionRef.current;
    interactionRef.current = null;
    setGuides([]);

    if (!st) return;

    if (st.mode === 'draw' && st.drawPoints && st.drawPoints.length > 1) {
      const xs = st.drawPoints.map((p) => p.x);
      const ys = st.drawPoints.map((p) => p.y);
      const pad = Math.max(8, brushWidth);
      const minX = Math.min(...xs) - pad;
      const minY = Math.min(...ys) - pad;
      const maxX = Math.max(...xs) + pad;
      const maxY = Math.max(...ys) + pad;
      const localPts = st.drawPoints.map((p) => ({ x: p.x - minX, y: p.y - minY }));
      const isHighlighter = effectiveTool === 'highlighter';
      const newPath: PathElement = {
        id: uid('pth'),
        type: 'path',
        name: isHighlighter ? 'Sublinhado livre' : 'Traço livre',
        x: Math.round(minX),
        y: Math.round(minY),
        width: Math.max(12, Math.round(maxX - minX)),
        height: Math.max(12, Math.round(maxY - minY)),
        rotation: 0,
        opacity: isHighlighter ? 0.38 : 1,
        locked: false,
        visible: true,
        points: localPts,
        stroke: brushColor,
        strokeWidth: isHighlighter ? Math.max(14, brushWidth * 2.5) : brushWidth,
        tool: isHighlighter ? 'highlighter' : 'pen',
      };
      onUpdateElements((els) => [...els, newPath], true);
      setDraftPath(null);
      return;
    }
    setDraftPath(null);

    if (st.mode === 'marquee' && st.marquee) {
      const x1 = Math.min(st.marquee.x1, st.marquee.x2);
      const y1 = Math.min(st.marquee.y1, st.marquee.y2);
      const x2 = Math.max(st.marquee.x1, st.marquee.x2);
      const y2 = Math.max(st.marquee.y1, st.marquee.y2);
      if (x2 - x1 > 4 && y2 - y1 > 4) {
        const hit = page.elements
          .filter(
            (el) =>
              el.visible &&
              el.x < x2 &&
              el.x + el.width > x1 &&
              el.y < y2 &&
              el.y + el.height > y1
          )
          .map((el) => el.id);
        onSelectIds(expandGroupIds(hit));
      }
      setMarqueeRect(null);
      return;
    }

    if (st.moved && (st.mode === 'move' || st.mode === 'resize' || st.mode === 'rotate')) {
      onCommitHistory();
    }
  };

  const selectedElements = page.elements.filter((el) => selectedIds.includes(el.id));
  const singleSelected = selectedElements.length === 1 ? selectedElements[0] : null;
  const anyGrouped = selectedElements.some((el) => Boolean(el.groupId));
  const editingTextEl = editingTextId
    ? (page.elements.find((el) => el.id === editingTextId && el.type === 'text') as TextElement | undefined)
    : undefined;
  const editingTableEl = editingCell
    ? (page.elements.find((el) => el.id === editingCell.elId && el.type === 'table') as TableElement | undefined)
    : undefined;

  const cursorClass =
    effectiveTool === 'hand'
      ? 'cursor-grab active:cursor-grabbing'
      : effectiveTool === 'pen' || effectiveTool === 'highlighter'
      ? 'cursor-crosshair'
      : effectiveTool === 'eraser'
      ? 'cursor-cell'
      : 'cursor-default';

  const scaledW = Math.round(page.width * zoom);
  const scaledH = Math.round(page.height * zoom);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const pt = clientToCanvas(e.clientX, e.clientY);
      onDropImageFile(file, pt.x, pt.y);
    }
  };

  const renderSelectionOverlay = () => {
    if (selectedElements.length === 0) return null;

    if (singleSelected) {
      const el = singleSelected;
      const locked = isLockedForCurrentRole(el);
      const transform = `translate(${el.x}, ${el.y})${
        el.rotation ? ` rotate(${el.rotation}, ${el.width / 2}, ${el.height / 2})` : ''
      }`;
      const handleSize = Math.max(8, 9 / zoom);
      const half = handleSize / 2;
      const handles: { h: ResizeHandle; cx: number; cy: number; cursor: string }[] = [
        { h: 'nw', cx: 0, cy: 0, cursor: 'nwse-resize' },
        { h: 'n', cx: el.width / 2, cy: 0, cursor: 'ns-resize' },
        { h: 'ne', cx: el.width, cy: 0, cursor: 'nesw-resize' },
        { h: 'e', cx: el.width, cy: el.height / 2, cursor: 'ew-resize' },
        { h: 'se', cx: el.width, cy: el.height, cursor: 'nwse-resize' },
        { h: 's', cx: el.width / 2, cy: el.height, cursor: 'ns-resize' },
        { h: 'sw', cx: 0, cy: el.height, cursor: 'nesw-resize' },
        { h: 'w', cx: 0, cy: el.height / 2, cursor: 'ew-resize' },
      ];

      return (
        <g transform={transform}>
          <rect
            x={-1}
            y={-1}
            width={el.width + 2}
            height={el.height + 2}
            fill="none"
            stroke={locked ? '#D97706' : '#0E4D8B'}
            strokeWidth={Math.max(1.5, 2 / zoom)}
            strokeDasharray={locked ? '5 4' : undefined}
            pointerEvents="none"
          />
          {!locked && (
            <>
              {handles.map((item) => (
                <rect
                  key={item.h}
                  x={item.cx - half}
                  y={item.cy - half}
                  width={handleSize}
                  height={handleSize}
                  rx={2 / zoom}
                  fill="#FFFFFF"
                  stroke="#0E4D8B"
                  strokeWidth={Math.max(1.2, 1.8 / zoom)}
                  style={{ cursor: item.cursor }}
                  onPointerDown={(e) => handleResizePointerDown(e, el, item.h)}
                />
              ))}
              {/* Rotate stem & knob */}
              <line
                x1={el.width / 2}
                y1={0}
                x2={el.width / 2}
                y2={-26 / zoom}
                stroke="#0E4D8B"
                strokeWidth={Math.max(1, 1.5 / zoom)}
                pointerEvents="none"
              />
              <circle
                cx={el.width / 2}
                cy={-28 / zoom}
                r={6.5 / zoom}
                fill="#FFFFFF"
                stroke="#0E4D8B"
                strokeWidth={Math.max(1.2, 1.8 / zoom)}
                style={{ cursor: 'grab' }}
                onPointerDown={(e) => handleRotatePointerDown(e, el)}
              />
            </>
          )}
        </g>
      );
    }

    // Multi-selection combined bounding box
    const minX = Math.min(...selectedElements.map((e) => e.x));
    const minY = Math.min(...selectedElements.map((e) => e.y));
    const maxX = Math.max(...selectedElements.map((e) => e.x + e.width));
    const maxY = Math.max(...selectedElements.map((e) => e.y + e.height));
    return (
      <rect
        x={minX - 2}
        y={minY - 2}
        width={maxX - minX + 4}
        height={maxY - minY + 4}
        fill="rgba(14, 77, 139, 0.05)"
        stroke="#0E4D8B"
        strokeWidth={Math.max(1.5, 2 / zoom)}
        strokeDasharray="6 4"
        pointerEvents="none"
      />
    );
  };

  return (
    <div
      ref={viewportRef}
      onWheel={handleViewportWheel}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="relative flex-1 overflow-auto subtle-scroll bg-[#E8EEF4] dark:bg-[#0D141F] flex items-center justify-center p-6 sm:p-10 select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 1px 1px, rgba(100,116,139,0.22) 1px, transparent 0)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Contextual Floating Action Bar for selected elements */}
      {selectedElements.length > 0 && !editingTextId && (
        <div
          className="fixed sm:absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-1.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 shadow-lg"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="px-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {selectedElements.length === 1
              ? `${singleSelected?.width}×${singleSelected?.height}${singleSelected?.rotation ? ` · ${singleSelected.rotation}°` : ''}`
              : `${selectedElements.length} sel.`}
          </span>
          <span className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
          <button
            type="button"
            onClick={onBringForward}
            title="Trazer para frente"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ArrowUp size={14} />
          </button>
          <button
            type="button"
            onClick={onSendBackward}
            title="Enviar para trás"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ArrowDown size={14} />
          </button>
          {(selectedElements.length > 1 || anyGrouped) && (
            <button
              type="button"
              onClick={onGroupToggle}
              title={anyGrouped ? 'Desagrupar' : 'Agrupar'}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {anyGrouped ? <Ungroup size={14} /> : <Group size={14} />}
            </button>
          )}
          <button
            type="button"
            onClick={onDuplicateSelected}
            title="Duplicar (Ctrl+D)"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            onClick={onToggleLock}
            title="Bloquear / Desbloquear"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {selectedElements.every((e) => e.locked) ? <Unlock size={14} /> : <Lock size={14} />}
          </button>
          <button
            type="button"
            onClick={onDeleteSelected}
            title="Eliminar (Delete)"
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}

      {/* Artboard Container */}
      <div
        className="relative shrink-0 shadow-[0_18px_50px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/5"
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
          transform: `translate(${pan.x}px, ${pan.y}px)`,
        }}
      >
        <svg
          ref={svgRef}
          width={scaledW}
          height={scaledH}
          viewBox={`0 0 ${page.width} ${page.height}`}
          className={`block w-full h-full touch-none ${cursorClass}`}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Page Background */}
          <rect width={page.width} height={page.height} fill={page.backgroundColor} />

          {/* Optional Grid Overlay */}
          {showGrid && (
            <g pointerEvents="none">
              <defs>
                <pattern id="editor-grid" width={40} height={40} patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(14,77,139,0.10)"
                    strokeWidth={1}
                  />
                </pattern>
              </defs>
              <rect width={page.width} height={page.height} fill="url(#editor-grid)" />
            </g>
          )}

          {/* Scene Elements */}
          {page.elements.map((el) => (
            <g
              key={el.id}
              onPointerDown={(e) => handleElementPointerDown(e, el)}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (el.type === 'text' && !isLockedForCurrentRole(el)) {
                  setEditingTextId(el.id);
                }
              }}
              style={{ cursor: effectiveTool === 'select' ? (isLockedForCurrentRole(el) ? 'not-allowed' : 'move') : undefined }}
            >
              <ElementSvgNode
                el={el}
                idPrefix="cv"
                hideText={editingTextId === el.id}
                onCellDoubleClick={(elId, r, c) => {
                  const target = page.elements.find((item) => item.id === elId);
                  if (target && !isLockedForCurrentRole(target)) {
                    setEditingCell({ elId, r, c });
                  }
                }}
              />
            </g>
          ))}

          {/* Freehand Drawing Live Preview */}
          {draftPath && draftPath.length > 1 && (
            <path
              d={buildFreehandPathD(draftPath)}
              fill="none"
              stroke={brushColor}
              strokeWidth={effectiveTool === 'highlighter' ? Math.max(14, brushWidth * 2.5) : brushWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={effectiveTool === 'highlighter' ? 0.38 : 1}
              pointerEvents="none"
            />
          )}

          {/* Smart Alignment Snap Guides */}
          {guides.map((g, idx) =>
            g.orientation === 'v' ? (
              <line
                key={idx}
                x1={g.position}
                y1={0}
                x2={g.position}
                y2={page.height}
                stroke="#D946EF"
                strokeWidth={Math.max(1, 1.5 / zoom)}
                strokeDasharray="4 3"
                pointerEvents="none"
              />
            ) : (
              <line
                key={idx}
                x1={0}
                y1={g.position}
                x2={page.width}
                y2={g.position}
                stroke="#D946EF"
                strokeWidth={Math.max(1, 1.5 / zoom)}
                strokeDasharray="4 3"
                pointerEvents="none"
              />
            )
          )}

          {/* Marquee Selection Box */}
          {marqueeRect && (
            <rect
              x={marqueeRect.x}
              y={marqueeRect.y}
              width={marqueeRect.w}
              height={marqueeRect.h}
              fill="rgba(14, 77, 139, 0.08)"
              stroke="#0E4D8B"
              strokeWidth={Math.max(1, 1.5 / zoom)}
              strokeDasharray="4 3"
              pointerEvents="none"
            />
          )}

          {/* Selection Overlay & Handles */}
          {renderSelectionOverlay()}
        </svg>

        {/* Direct Inline Text Editor Overlay */}
        {editingTextEl && (
          <textarea
            autoFocus
            value={editingTextEl.text}
            onChange={(e) => {
              const val = e.target.value;
              onUpdateElements(
                (els) => els.map((el) => (el.id === editingTextEl.id ? { ...el, text: val } : el)),
                false
              );
            }}
            onBlur={() => {
              setEditingTextId(null);
              onCommitHistory();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setEditingTextId(null);
                onCommitHistory();
              }
            }}
            style={{
              position: 'absolute',
              left: `${editingTextEl.x * zoom}px`,
              top: `${editingTextEl.y * zoom}px`,
              width: `${editingTextEl.width * zoom}px`,
              height: `${editingTextEl.height * zoom}px`,
              transform: editingTextEl.rotation ? `rotate(${editingTextEl.rotation}deg)` : undefined,
              padding: `${(editingTextEl.padding ?? 4) * zoom}px`,
              fontFamily: editingTextEl.fontFamily,
              fontSize: `${editingTextEl.fontSize * zoom}px`,
              fontWeight: editingTextEl.fontWeight,
              fontStyle: editingTextEl.fontStyle,
              textAlign: editingTextEl.textAlign,
              lineHeight: editingTextEl.lineHeight,
              letterSpacing: `${editingTextEl.letterSpacing * zoom}px`,
              color: editingTextEl.color,
              background: 'rgba(255,255,255,0.12)',
              border: '2px solid #0E4D8B',
              borderRadius: '4px',
              outline: 'none',
              resize: 'none',
              overflow: 'hidden',
              zIndex: 30,
            }}
          />
        )}

        {/* Direct Inline Table Cell Editor Overlay */}
        {editingTableEl && editingCell && (() => {
          const rows = editingTableEl.rows.length || 1;
          const cols = editingTableEl.rows[0]?.length || 1;
          const rh = editingTableEl.height / rows;
          const cw = editingTableEl.width / cols;
          const value = editingTableEl.rows[editingCell.r]?.[editingCell.c] ?? '';
          return (
            <input
              autoFocus
              type="text"
              value={value}
              onChange={(e) => {
                const nextVal = e.target.value;
                onUpdateElements(
                  (els) =>
                    els.map((el) => {
                      if (el.id !== editingTableEl.id || el.type !== 'table') return el;
                      const nextRows = el.rows.map((row, ri) =>
                        ri === editingCell.r
                          ? row.map((cell, ci) => (ci === editingCell.c ? nextVal : cell))
                          : row
                      );
                      return { ...el, rows: nextRows };
                    }),
                  false
                );
              }}
              onBlur={() => {
                setEditingCell(null);
                onCommitHistory();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  setEditingCell(null);
                  onCommitHistory();
                }
              }}
              style={{
                position: 'absolute',
                left: `${(editingTableEl.x + editingCell.c * cw) * zoom}px`,
                top: `${(editingTableEl.y + editingCell.r * rh) * zoom}px`,
                width: `${cw * zoom}px`,
                height: `${rh * zoom}px`,
                padding: '0 6px',
                fontSize: `${editingTableEl.fontSize * zoom}px`,
                background: '#FFFFFF',
                color: '#0F172A',
                border: '2px solid #0E4D8B',
                outline: 'none',
                zIndex: 35,
              }}
            />
          );
        })()}
      </div>
    </div>
  );
}
