import { jsPDF } from 'jspdf';
import {
  ChartElement,
  ConnectorElement,
  EditorElement,
  EditorPage,
  IconElement,
  ImageElement,
  PathElement,
  ShapeElement,
  TableElement,
  TextElement,
} from '../data/editorTypes';
import { getIconById } from '../data/editorIcons';

function esc(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapTextLines(text: string, maxWidth: number, fontSize: number): string[] {
  const approxCharWidth = fontSize * 0.54;
  const maxChars = Math.max(4, Math.floor(maxWidth / approxCharWidth));
  const rawParagraphs = (text || '').split('\n');
  const lines: string[] = [];

  for (const para of rawParagraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : [''];
}

export function buildShapePath(shape: ShapeElement['shape'], w: number, h: number): string {
  const cx = w / 2;
  const cy = h / 2;
  switch (shape) {
    case 'triangle':
      return `M ${cx} 2 L ${w - 2} ${h - 2} L 2 ${h - 2} Z`;
    case 'diamond':
      return `M ${cx} 2 L ${w - 2} ${cy} L ${cx} ${h - 2} L 2 ${cy} Z`;
    case 'hexagon':
      return `M ${w * 0.25} 2 L ${w * 0.75} 2 L ${w - 2} ${cy} L ${w * 0.75} ${h - 2} L ${w * 0.25} ${h - 2} L 2 ${cy} Z`;
    case 'star': {
      const outer = Math.min(w, h) / 2 - 2;
      const inner = outer * 0.44;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const r = i % 2 === 0 ? outer : inner;
        pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)} ${(cy + r * Math.sin(angle)).toFixed(1)}`);
      }
      return `M ${pts.join(' L ')} Z`;
    }
    case 'callout': {
      const r = Math.min(12, w / 6, h / 6);
      const bodyH = h * 0.78;
      return `M ${r} 2 H ${w - r} Q ${w - 2} 2 ${w - 2} ${r} V ${bodyH - r} Q ${w - 2} ${bodyH} ${w - r} ${bodyH} H ${w * 0.36} L ${w * 0.22} ${h - 2} L ${w * 0.24} ${bodyH} H ${r} Q 2 ${bodyH} 2 ${bodyH - r} V ${r} Q 2 2 ${r} 2 Z`;
    }
    default:
      return '';
  }
}

export function buildConnectorCoords(el: ConnectorElement) {
  const { width: w, height: h, direction } = el;
  const pad = 6;
  switch (direction) {
    case 'lr':
      return { x1: pad, y1: h / 2, x2: w - pad, y2: h / 2 };
    case 'rl':
      return { x1: w - pad, y1: h / 2, x2: pad, y2: h / 2 };
    case 'tb':
      return { x1: w / 2, y1: pad, x2: w / 2, y2: h - pad };
    case 'bt':
      return { x1: w / 2, y1: h - pad, x2: w / 2, y2: pad };
    case 'bl-tr':
      return { x1: pad, y1: h - pad, x2: w - pad, y2: pad };
    case 'tl-br':
    default:
      return { x1: pad, y1: pad, x2: w - pad, y2: h - pad };
  }
}

export function buildConnectorPathD(el: ConnectorElement): string {
  const { x1, y1, x2, y2 } = buildConnectorCoords(el);
  if (el.style === 'curved') {
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (Math.abs(dx) >= Math.abs(dy)) {
      return `M ${x1} ${y1} C ${x1 + dx * 0.5} ${y1}, ${x2 - dx * 0.5} ${y2}, ${x2} ${y2}`;
    }
    return `M ${x1} ${y1} C ${x1} ${y1 + dy * 0.5}, ${x2} ${y2 - dy * 0.5}, ${x2} ${y2}`;
  }
  if (el.style === 'elbow') {
    const midX = (x1 + x2) / 2;
    return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
  }
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

export function buildFreehandPathD(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y} L ${points[0].x + 0.1} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

function renderChartSvgString(el: ChartElement): string {
  const { width: w, height: h, data, chartKind, title, showLegend, showValues, backgroundColor, textColor, gridColor } = el;
  const parts: string[] = [];
  parts.push(`<rect width="${w}" height="${h}" rx="12" fill="${esc(backgroundColor)}" stroke="${esc(gridColor)}" stroke-width="1"/>`);
  const topPad = title ? 42 : 20;
  if (title) {
    parts.push(`<text x="20" y="28" fill="${esc(textColor)}" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700">${esc(title)}</text>`);
  }
  const legendH = showLegend ? 32 : 14;
  const plotW = Math.max(40, w - 58);
  const plotH = Math.max(40, h - topPad - legendH - 22);
  const plotX = 40;
  const plotY = topPad + 6;
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  if (chartKind === 'bar' || chartKind === 'line') {
    for (let i = 0; i <= 4; i++) {
      const gy = plotY + (plotH / 4) * i;
      const tick = Math.round(maxVal * (1 - i / 4));
      parts.push(`<line x1="${plotX}" y1="${gy}" x2="${plotX + plotW}" y2="${gy}" stroke="${esc(gridColor)}" stroke-width="1" stroke-dasharray="3 3"/>`);
      parts.push(`<text x="${plotX - 8}" y="${gy + 4}" text-anchor="end" fill="${esc(textColor)}" opacity="0.65" font-family="IBM Plex Mono, monospace" font-size="10">${tick}</text>`);
    }
    const step = plotW / Math.max(1, data.length);
    if (chartKind === 'bar') {
      data.forEach((d, idx) => {
        const bw = Math.min(48, step * 0.62);
        const bh = (Math.max(0, d.value) / maxVal) * plotH;
        const bx = plotX + step * idx + (step - bw) / 2;
        const by = plotY + plotH - bh;
        parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${esc(d.color)}"/>`);
        if (showValues) {
          parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" fill="${esc(textColor)}" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">${d.value}</text>`);
        }
        parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(plotY + plotH + 15).toFixed(1)}" text-anchor="middle" fill="${esc(textColor)}" opacity="0.8" font-family="Public Sans, sans-serif" font-size="10">${esc(d.label.slice(0, 10))}</text>`);
      });
    } else {
      const pts = data.map((d, idx) => ({
        x: plotX + step * idx + step / 2,
        y: plotY + plotH - (Math.max(0, d.value) / maxVal) * plotH,
        d,
      }));
      if (pts.length > 0) {
        const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
        parts.push(`<path d="${lineD}" fill="none" stroke="${esc(data[0]?.color || '#0E4D8B')}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`);
        pts.forEach((p) => {
          parts.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${esc(p.d.color)}" stroke="#FFFFFF" stroke-width="1.5"/>`);
          if (showValues) {
            parts.push(`<text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" fill="${esc(textColor)}" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">${p.d.value}</text>`);
          }
          parts.push(`<text x="${p.x.toFixed(1)}" y="${(plotY + plotH + 15).toFixed(1)}" text-anchor="middle" fill="${esc(textColor)}" opacity="0.8" font-family="Public Sans, sans-serif" font-size="10">${esc(p.d.label.slice(0, 10))}</text>`);
        });
      }
    }
  } else {
    const cx = w / 2;
    const cy = topPad + (h - topPad - legendH) / 2;
    const r = Math.max(20, Math.min(w - 60, h - topPad - legendH - 20) / 2);
    const total = Math.max(1, data.reduce((sum, d) => sum + Math.max(0, d.value), 0));
    let startAngle = -Math.PI / 2;
    data.forEach((d) => {
      const slice = (Math.max(0, d.value) / total) * Math.PI * 2;
      const endAngle = startAngle + slice;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = slice > Math.PI ? 1 : 0;
      const segD =
        slice >= Math.PI * 1.999
          ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 0 ${cx} ${cy + r} A ${r} ${r} 0 1 0 ${cx} ${cy - r} Z`
          : `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      parts.push(`<path d="${segD}" fill="${esc(d.color)}" stroke="${esc(backgroundColor)}" stroke-width="2"/>`);
      if (showValues && slice > 0.3) {
        const mid = startAngle + slice / 2;
        const lr = chartKind === 'donut' ? r * 0.72 : r * 0.58;
        const pct = Math.round((d.value / total) * 100);
        parts.push(`<text x="${(cx + lr * Math.cos(mid)).toFixed(1)}" y="${(cy + lr * Math.sin(mid) + 4).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700">${pct}%</text>`);
      }
      startAngle = endAngle;
    });
    if (chartKind === 'donut') {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.48).toFixed(1)}" fill="${esc(backgroundColor)}"/>`);
      parts.push(`<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="${esc(textColor)}" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700">${total}</text>`);
    }
  }

  if (showLegend && data.length > 0) {
    const legY = h - 14;
    const itemW = (w - 32) / Math.min(data.length, 6);
    data.slice(0, 6).forEach((d, idx) => {
      const lx = 16 + idx * itemW;
      parts.push(`<rect x="${lx}" y="${legY - 8}" width="8" height="8" rx="2" fill="${esc(d.color)}"/>`);
      parts.push(`<text x="${lx + 12}" y="${legY}" fill="${esc(textColor)}" opacity="0.85" font-family="Public Sans, sans-serif" font-size="10">${esc(d.label.slice(0, 12))}</text>`);
    });
  }
  return parts.join('');
}

function renderElementSvgString(el: EditorElement, defs: string[]): string {
  if (!el.visible) return '';
  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;
  const transform = `translate(${el.x}, ${el.y})${el.rotation ? ` rotate(${el.rotation}, ${el.width / 2}, ${el.height / 2})` : ''}`;
  const opacityAttr = el.opacity < 1 ? ` opacity="${el.opacity}"` : '';

  if (el.type === 'shape') {
    const s = el as ShapeElement;
    let body = '';
    const dash = s.dashed ? ` stroke-dasharray="8 6"` : '';
    const filterId = `sh-${s.id}`;
    let filterAttr = '';
    if (s.shadow) {
      defs.push(`<filter id="${filterId}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#0F172A" flood-opacity="0.14"/></filter>`);
      filterAttr = ` filter="url(#${filterId})"`;
    }
    if (s.shape === 'rect' || s.shape === 'rounded-rect') {
      const rx = s.shape === 'rounded-rect' ? s.cornerRadius ?? 14 : s.cornerRadius ?? 0;
      body = `<rect width="${s.width}" height="${s.height}" rx="${rx}" fill="${esc(s.fill)}" stroke="${esc(s.stroke)}" stroke-width="${s.strokeWidth}"${dash}${filterAttr}/>`;
    } else if (s.shape === 'circle' || s.shape === 'ellipse') {
      body = `<ellipse cx="${s.width / 2}" cy="${s.height / 2}" rx="${Math.max(1, s.width / 2 - s.strokeWidth / 2)}" ry="${Math.max(1, s.height / 2 - s.strokeWidth / 2)}" fill="${esc(s.fill)}" stroke="${esc(s.stroke)}" stroke-width="${s.strokeWidth}"${dash}${filterAttr}/>`;
    } else if (s.shape === 'line') {
      body = `<line x1="0" y1="${s.height / 2}" x2="${s.width}" y2="${s.height / 2}" stroke="${esc(s.stroke)}" stroke-width="${Math.max(1, s.strokeWidth)}" stroke-linecap="round"${dash}/>`;
    } else {
      body = `<path d="${buildShapePath(s.shape, s.width, s.height)}" fill="${esc(s.fill)}" stroke="${esc(s.stroke)}" stroke-width="${s.strokeWidth}" stroke-linejoin="round"${dash}${filterAttr}/>`;
    }
    return `<g transform="${transform}"${opacityAttr}>${body}</g>`;
  }

  if (el.type === 'text') {
    const t = el as TextElement;
    const pad = t.padding ?? 4;
    const bgRect =
      t.backgroundColor && t.backgroundColor !== 'transparent'
        ? `<rect width="${t.width}" height="${t.height}" rx="${t.borderRadius ?? 6}" fill="${esc(t.backgroundColor)}"/>`
        : '';
    const lines = wrapTextLines(t.text, Math.max(20, t.width - pad * 2), t.fontSize);
    const lh = t.fontSize * t.lineHeight;
    const anchor = t.textAlign === 'center' ? 'middle' : t.textAlign === 'right' ? 'end' : 'start';
    const xPos = t.textAlign === 'center' ? t.width / 2 : t.textAlign === 'right' ? t.width - pad : pad;
    const textEls = lines
      .map(
        (line, i) =>
          `<text x="${xPos}" y="${pad + t.fontSize * 0.92 + i * lh}" text-anchor="${anchor}" fill="${esc(t.color)}" font-family="${esc(t.fontFamily)}" font-size="${t.fontSize}" font-weight="${t.fontWeight}" font-style="${t.fontStyle}" text-decoration="${t.textDecoration}" letter-spacing="${t.letterSpacing}">${esc(line)}</text>`
      )
      .join('');
    return `<g transform="${transform}"${opacityAttr}>${bgRect}${textEls}</g>`;
  }

  if (el.type === 'image') {
    const img = el as ImageElement;
    const clipId = `clip-${img.id}`;
    defs.push(`<clipPath id="${clipId}"><rect width="${img.width}" height="${img.height}" rx="${img.borderRadius || 0}"/></clipPath>`);
    const scaleX = 1 / Math.max(0.1, 1 - img.crop.left - img.crop.right);
    const scaleY = 1 / Math.max(0.1, 1 - img.crop.top - img.crop.bottom);
    const innerW = img.width * scaleX;
    const innerH = img.height * scaleY;
    const innerX = -img.crop.left * innerW;
    const innerY = -img.crop.top * innerH;
    const cssFilter = `brightness(${img.filters.brightness}%) contrast(${img.filters.contrast}%) saturate(${img.filters.saturation}%) grayscale(${img.filters.grayscale}%) sepia(${img.filters.sepia}%) blur(${img.filters.blur}px)`;
    const par = img.fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';
    const strokeRect =
      img.stroke && img.strokeWidth
        ? `<rect width="${img.width}" height="${img.height}" rx="${img.borderRadius || 0}" fill="none" stroke="${esc(img.stroke)}" stroke-width="${img.strokeWidth}"/>`
        : '';
    return `<g transform="${transform}"${opacityAttr}><g clip-path="url(#${clipId})"><image href="${esc(img.src)}" x="${innerX}" y="${innerY}" width="${innerW}" height="${innerH}" preserveAspectRatio="${par}" style="filter:${cssFilter}"/></g>${strokeRect}</g>`;
  }

  if (el.type === 'table') {
    const tb = el as TableElement;
    const rows = tb.rows.length || 1;
    const cols = tb.rows[0]?.length || 1;
    const rh = tb.height / rows;
    const cw = tb.width / cols;
    const cells: string[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isHeader = tb.headerRow && r === 0;
        const fill = isHeader ? tb.headerBg : r % 2 === 0 ? tb.stripeBg : tb.cellBg;
        const color = isHeader ? tb.headerColor : tb.textColor;
        const val = tb.rows[r]?.[c] ?? '';
        cells.push(`<rect x="${(c * cw).toFixed(1)}" y="${(r * rh).toFixed(1)}" width="${cw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${esc(fill)}" stroke="${esc(tb.borderColor)}" stroke-width="1"/>`);
        cells.push(`<text x="${(c * cw + 8).toFixed(1)}" y="${(r * rh + rh / 2 + tb.fontSize * 0.35).toFixed(1)}" fill="${esc(color)}" font-family="Public Sans, sans-serif" font-size="${tb.fontSize}" font-weight="${isHeader ? 700 : 400}">${esc(val)}</text>`);
      }
    }
    return `<g transform="${transform}"${opacityAttr}>${cells.join('')}</g>`;
  }

  if (el.type === 'icon') {
    const ic = el as IconElement;
    const def = getIconById(ic.iconId);
    const sx = ic.width / 24;
    const sy = ic.height / 24;
    return `<g transform="${transform} scale(${sx.toFixed(3)}, ${sy.toFixed(3)})"${opacityAttr} fill="none" stroke="${esc(ic.color)}" stroke-width="${ic.strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${def.paths.join('')}</g>`;
  }

  if (el.type === 'chart') {
    return `<g transform="${transform}"${opacityAttr}>${renderChartSvgString(el as ChartElement)}</g>`;
  }

  if (el.type === 'connector') {
    const cn = el as ConnectorElement;
    const startId = `ms-${cn.id}`;
    const endId = `me-${cn.id}`;
    const makeMarker = (id: string, kind: ConnectorElement['endHead']) => {
      if (kind === 'arrow') {
        return `<marker id="${id}" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9 z" fill="${esc(cn.stroke)}"/></marker>`;
      }
      if (kind === 'circle') {
        return `<marker id="${id}" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><circle cx="4" cy="4" r="3" fill="${esc(cn.stroke)}"/></marker>`;
      }
      if (kind === 'diamond') {
        return `<marker id="${id}" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M 1 5 L 5 1 L 9 5 L 5 9 z" fill="${esc(cn.stroke)}"/></marker>`;
      }
      return '';
    };
    const mStart = makeMarker(startId, cn.startHead);
    const mEnd = makeMarker(endId, cn.endHead);
    if (mStart) defs.push(mStart);
    if (mEnd) defs.push(mEnd);
    const d = buildConnectorPathD(cn);
    const dash = cn.dashed ? ` stroke-dasharray="8 5"` : '';
    return `<g transform="${transform}"${opacityAttr}><path d="${d}" fill="none" stroke="${esc(cn.stroke)}" stroke-width="${cn.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dash}${mStart ? ` marker-start="url(#${startId})"` : ''}${mEnd ? ` marker-end="url(#${endId})"` : ''}/></g>`;
  }

  if (el.type === 'path') {
    const pt = el as PathElement;
    const d = buildFreehandPathD(pt.points);
    return `<g transform="${transform}"${opacityAttr}><path d="${d}" fill="none" stroke="${esc(pt.stroke)}" stroke-width="${pt.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  // Keep lint happy on unused cx/cy hint
  void cx;
  void cy;
  return '';
}

export function buildPageSvgString(page: EditorPage): string {
  const defs: string[] = [];
  const body = page.elements.map((el) => renderElementSvgString(el, defs)).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${page.width}" height="${page.height}" viewBox="0 0 ${page.width} ${page.height}">
  <defs>${defs.join('\n')}</defs>
  <rect width="${page.width}" height="${page.height}" fill="${esc(page.backgroundColor)}"/>
  ${body}
</svg>`;
}

/**
 * Ensures any local relative image src inside the SVG is inlined as a Data URL
 * so HTML5 Canvas rasterization works without tainted-canvas errors.
 */
async function inlineLocalImages(page: EditorPage): Promise<EditorPage> {
  const updated = await Promise.all(
    page.elements.map(async (el) => {
      if (el.type !== 'image' || el.src.startsWith('data:')) return el;
      try {
        const res = await fetch(el.src);
        const blob = await res.blob();
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(String(reader.result || el.src));
          reader.onerror = () => resolve(el.src);
          reader.readAsDataURL(blob);
        });
        return { ...el, src: dataUrl };
      } catch {
        return el;
      }
    })
  );
  return { ...page, elements: updated };
}

export async function renderPageToDataUrl(
  page: EditorPage,
  format: 'png' | 'jpeg' = 'png',
  scale = 2
): Promise<string> {
  const prepared = await inlineLocalImages(page);
  const svgStr = buildPageSvgString(prepared);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(page.width * scale);
        canvas.height = Math.round(page.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = page.backgroundColor || '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
        resolve(canvas.toDataURL(mime, format === 'jpeg' ? 0.92 : 1));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function safeFileBase(title: string): string {
  return (title || 'design-academico')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'design-academico';
}

export async function downloadPageSvg(page: EditorPage, title: string): Promise<void> {
  const prepared = await inlineLocalImages(page);
  const svgStr = buildPageSvgString(prepared);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${safeFileBase(title)}.svg`);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadPageImage(
  page: EditorPage,
  title: string,
  format: 'png' | 'jpeg',
  scale = 2
): Promise<void> {
  const dataUrl = await renderPageToDataUrl(page, format, scale);
  triggerDownload(dataUrl, `${safeFileBase(title)}.${format === 'jpeg' ? 'jpg' : 'png'}`);
}

export async function downloadPagesPdf(
  pages: EditorPage[],
  title: string,
  mode: 'original' | 'a4-portrait' | 'a4-landscape',
  scale = 2
): Promise<void> {
  if (pages.length === 0) return;

  const first = pages[0];
  const isA4P = mode === 'a4-portrait';
  const isA4L = mode === 'a4-landscape';

  const getOrientation = (p: EditorPage): 'p' | 'l' =>
    isA4P ? 'p' : isA4L ? 'l' : p.width >= p.height ? 'l' : 'p';

  const firstOrient = getOrientation(first);
  const doc = new jsPDF({
    orientation: firstOrient,
    unit: 'mm',
    format: isA4P || isA4L ? 'a4' : [Math.max(40, (first.width * 25.4) / 96), Math.max(40, (first.height * 25.4) / 96)],
    compress: true,
  });

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const orient = getOrientation(p);
    const pdfW = isA4P ? 210 : isA4L ? 297 : (p.width * 25.4) / 96;
    const pdfH = isA4P ? 297 : isA4L ? 210 : (p.height * 25.4) / 96;

    if (i > 0) {
      doc.addPage(isA4P || isA4L ? 'a4' : [pdfW, pdfH], orient);
    }

    const dataUrl = await renderPageToDataUrl(p, 'jpeg', scale);

    if (isA4P || isA4L) {
      // Fit cleanly centered on A4 sheet preserving aspect ratio
      const ratio = Math.min(pdfW / p.width, pdfH / p.height);
      const drawW = p.width * ratio;
      const drawH = p.height * ratio;
      const ox = (pdfW - drawW) / 2;
      const oy = (pdfH - drawH) / 2;
      doc.addImage(dataUrl, 'JPEG', ox, oy, drawW, drawH, undefined, 'FAST');
    } else {
      doc.addImage(dataUrl, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
    }
  }

  doc.save(`${safeFileBase(title)}${isA4P || isA4L ? '-a4' : ''}.pdf`);
}
