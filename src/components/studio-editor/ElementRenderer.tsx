import React from 'react';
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
} from '../../data/editorTypes';
import { getIconById } from '../../data/editorIcons';
import { buildConnectorPathD, buildFreehandPathD, buildShapePath } from '../../services/editorExport';

function renderChartReact(el: ChartElement) {
  const { width: w, height: h, data, chartKind, title, showLegend, showValues, backgroundColor, textColor, gridColor } = el;
  const topPad = title ? 42 : 20;
  const legendH = showLegend ? 32 : 14;
  const plotW = Math.max(40, w - 58);
  const plotH = Math.max(40, h - topPad - legendH - 22);
  const plotX = 40;
  const plotY = topPad + 6;
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <g>
      <rect width={w} height={h} rx={12} fill={backgroundColor} stroke={gridColor} strokeWidth={1} />
      {title && (
        <text
          x={20}
          y={28}
          fill={textColor}
          fontFamily='"Plus Jakarta Sans", sans-serif'
          fontSize={15}
          fontWeight={700}
        >
          {title}
        </text>
      )}

      {(chartKind === 'bar' || chartKind === 'line') && (
        <>
          {[0, 1, 2, 3, 4].map((i) => {
            const gy = plotY + (plotH / 4) * i;
            const tick = Math.round(maxVal * (1 - i / 4));
            return (
              <g key={i}>
                <line
                  x1={plotX}
                  y1={gy}
                  x2={plotX + plotW}
                  y2={gy}
                  stroke={gridColor}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <text
                  x={plotX - 8}
                  y={gy + 4}
                  textAnchor="end"
                  fill={textColor}
                  opacity={0.65}
                  fontFamily='"IBM Plex Mono", monospace'
                  fontSize={10}
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {chartKind === 'bar' &&
            data.map((d, idx) => {
              const step = plotW / Math.max(1, data.length);
              const bw = Math.min(48, step * 0.62);
              const bh = (Math.max(0, d.value) / maxVal) * plotH;
              const bx = plotX + step * idx + (step - bw) / 2;
              const by = plotY + plotH - bh;
              return (
                <g key={d.id}>
                  <rect x={bx} y={by} width={bw} height={bh} rx={4} fill={d.color} />
                  {showValues && (
                    <text
                      x={bx + bw / 2}
                      y={by - 5}
                      textAnchor="middle"
                      fill={textColor}
                      fontFamily='"IBM Plex Mono", monospace'
                      fontSize={10}
                      fontWeight={600}
                    >
                      {d.value}
                    </text>
                  )}
                  <text
                    x={bx + bw / 2}
                    y={plotY + plotH + 15}
                    textAnchor="middle"
                    fill={textColor}
                    opacity={0.82}
                    fontFamily='"Public Sans", sans-serif'
                    fontSize={10}
                  >
                    {d.label.slice(0, 10)}
                  </text>
                </g>
              );
            })}

          {chartKind === 'line' &&
            (() => {
              const step = plotW / Math.max(1, data.length);
              const pts = data.map((d, idx) => ({
                x: plotX + step * idx + step / 2,
                y: plotY + plotH - (Math.max(0, d.value) / maxVal) * plotH,
                d,
              }));
              const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
              return (
                <g>
                  {pts.length > 0 && (
                    <path
                      d={lineD}
                      fill="none"
                      stroke={data[0]?.color || '#0E4D8B'}
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  )}
                  {pts.map((p) => (
                    <g key={p.d.id}>
                      <circle cx={p.x} cy={p.y} r={4.5} fill={p.d.color} stroke="#FFFFFF" strokeWidth={1.5} />
                      {showValues && (
                        <text
                          x={p.x}
                          y={p.y - 9}
                          textAnchor="middle"
                          fill={textColor}
                          fontFamily='"IBM Plex Mono", monospace'
                          fontSize={10}
                          fontWeight={600}
                        >
                          {p.d.value}
                        </text>
                      )}
                      <text
                        x={p.x}
                        y={plotY + plotH + 15}
                        textAnchor="middle"
                        fill={textColor}
                        opacity={0.82}
                        fontFamily='"Public Sans", sans-serif'
                        fontSize={10}
                      >
                        {p.d.label.slice(0, 10)}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })()}
        </>
      )}

      {(chartKind === 'pie' || chartKind === 'donut') &&
        (() => {
          const cx = w / 2;
          const cy = topPad + (h - topPad - legendH) / 2;
          const r = Math.max(20, Math.min(w - 60, h - topPad - legendH - 20) / 2);
          const total = Math.max(1, data.reduce((sum, d) => sum + Math.max(0, d.value), 0));
          let startAngle = -Math.PI / 2;
          return (
            <g>
              {data.map((d) => {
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
                const mid = startAngle + slice / 2;
                const lr = chartKind === 'donut' ? r * 0.72 : r * 0.58;
                const pct = Math.round((d.value / total) * 100);
                startAngle = endAngle;
                return (
                  <g key={d.id}>
                    <path d={segD} fill={d.color} stroke={backgroundColor} strokeWidth={2} />
                    {showValues && slice > 0.3 && (
                      <text
                        x={cx + lr * Math.cos(mid)}
                        y={cy + lr * Math.sin(mid) + 4}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontFamily='"IBM Plex Mono", monospace'
                        fontSize={10}
                        fontWeight={700}
                      >
                        {pct}%
                      </text>
                    )}
                  </g>
                );
              })}
              {chartKind === 'donut' && (
                <>
                  <circle cx={cx} cy={cy} r={r * 0.48} fill={backgroundColor} />
                  <text
                    x={cx}
                    y={cy + 4}
                    textAnchor="middle"
                    fill={textColor}
                    fontFamily='"IBM Plex Mono", monospace'
                    fontSize={13}
                    fontWeight={700}
                  >
                    {total}
                  </text>
                </>
              )}
            </g>
          );
        })()}

      {showLegend && data.length > 0 && (
        <g>
          {data.slice(0, 6).map((d, idx) => {
            const itemW = (w - 32) / Math.min(data.length, 6);
            const lx = 16 + idx * itemW;
            const legY = h - 14;
            return (
              <g key={d.id}>
                <rect x={lx} y={legY - 8} width={8} height={8} rx={2} fill={d.color} />
                <text
                  x={lx + 12}
                  y={legY}
                  fill={textColor}
                  opacity={0.85}
                  fontFamily='"Public Sans", sans-serif'
                  fontSize={10}
                >
                  {d.label.slice(0, 12)}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

interface ElementSvgProps {
  el: EditorElement;
  idPrefix?: string;
  hideText?: boolean;
  onCellDoubleClick?: (elId: string, r: number, c: number) => void;
}

/** Parses simple static SVG primitives from our curated icon list safely without dangerouslySetInnerHTML */
export function renderIconPrimitives(paths: string[]) {
  return paths.map((raw, idx) => {
    const tagMatch = raw.match(/^<(\w+)\s+([^/>]+)/);
    if (!tagMatch) return null;
    const tag = tagMatch[1];
    const attrsStr = tagMatch[2];
    const attrs: Record<string, string> = {};
    const re = /([\w-]+)="([^"]*)"/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(attrsStr)) !== null) {
      attrs[m[1]] = m[2];
    }
    if (tag === 'path') return <path key={idx} d={attrs.d} />;
    if (tag === 'circle') return <circle key={idx} cx={attrs.cx} cy={attrs.cy} r={attrs.r} />;
    if (tag === 'rect') return <rect key={idx} x={attrs.x} y={attrs.y} width={attrs.width} height={attrs.height} rx={attrs.rx} />;
    if (tag === 'line') return <line key={idx} x1={attrs.x1} y1={attrs.y1} x2={attrs.x2} y2={attrs.y2} />;
    if (tag === 'polyline') return <polyline key={idx} points={attrs.points} />;
    if (tag === 'polygon') return <polygon key={idx} points={attrs.points} />;
    return null;
  });
}

export function ElementSvgNode({
  el,
  idPrefix = 'cv',
  hideText = false,
  onCellDoubleClick,
}: ElementSvgProps) {
  if (!el.visible) return null;
  const transform = `translate(${el.x}, ${el.y})${
    el.rotation ? ` rotate(${el.rotation}, ${el.width / 2}, ${el.height / 2})` : ''
  }`;

  if (el.type === 'shape') {
    const s = el as ShapeElement;
    const dash = s.dashed ? '8 6' : undefined;
    const filterId = `${idPrefix}-sh-${s.id}`;
    return (
      <g transform={transform} opacity={el.opacity}>
        {s.shadow && (
          <defs>
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#0F172A" floodOpacity="0.14" />
            </filter>
          </defs>
        )}
        {(s.shape === 'rect' || s.shape === 'rounded-rect') && (
          <rect
            width={s.width}
            height={s.height}
            rx={s.shape === 'rounded-rect' ? s.cornerRadius ?? 14 : s.cornerRadius ?? 0}
            fill={s.fill}
            stroke={s.stroke}
            strokeWidth={s.strokeWidth}
            strokeDasharray={dash}
            filter={s.shadow ? `url(#${filterId})` : undefined}
          />
        )}
        {(s.shape === 'circle' || s.shape === 'ellipse') && (
          <ellipse
            cx={s.width / 2}
            cy={s.height / 2}
            rx={Math.max(1, s.width / 2 - s.strokeWidth / 2)}
            ry={Math.max(1, s.height / 2 - s.strokeWidth / 2)}
            fill={s.fill}
            stroke={s.stroke}
            strokeWidth={s.strokeWidth}
            strokeDasharray={dash}
            filter={s.shadow ? `url(#${filterId})` : undefined}
          />
        )}
        {s.shape === 'line' && (
          <line
            x1={0}
            y1={s.height / 2}
            x2={s.width}
            y2={s.height / 2}
            stroke={s.stroke}
            strokeWidth={Math.max(1, s.strokeWidth)}
            strokeLinecap="round"
            strokeDasharray={dash}
          />
        )}
        {!['rect', 'rounded-rect', 'circle', 'ellipse', 'line'].includes(s.shape) && (
          <path
            d={buildShapePath(s.shape, s.width, s.height)}
            fill={s.fill}
            stroke={s.stroke}
            strokeWidth={s.strokeWidth}
            strokeLinejoin="round"
            strokeDasharray={dash}
            filter={s.shadow ? `url(#${filterId})` : undefined}
          />
        )}
      </g>
    );
  }

  if (el.type === 'text') {
    const t = el as TextElement;
    const pad = t.padding ?? 4;
    return (
      <g transform={transform} opacity={el.opacity}>
        {t.backgroundColor && t.backgroundColor !== 'transparent' && (
          <rect
            width={t.width}
            height={t.height}
            rx={t.borderRadius ?? 6}
            fill={t.backgroundColor}
          />
        )}
        {!hideText && (
          <foreignObject x={0} y={0} width={t.width} height={t.height}>
            <div
              style={{
                width: '100%',
                height: '100%',
                padding: `${pad}px`,
                boxSizing: 'border-box',
                fontFamily: t.fontFamily,
                fontSize: `${t.fontSize}px`,
                fontWeight: t.fontWeight,
                fontStyle: t.fontStyle,
                textDecoration: t.textDecoration,
                textAlign: t.textAlign,
                lineHeight: t.lineHeight,
                letterSpacing: `${t.letterSpacing}px`,
                color: t.color,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflow: 'hidden',
                userSelect: 'none',
              }}
            >
              {t.text}
            </div>
          </foreignObject>
        )}
      </g>
    );
  }

  if (el.type === 'image') {
    const img = el as ImageElement;
    const clipId = `${idPrefix}-clip-${img.id}`;
    const scaleX = 1 / Math.max(0.1, 1 - img.crop.left - img.crop.right);
    const scaleY = 1 / Math.max(0.1, 1 - img.crop.top - img.crop.bottom);
    const innerW = img.width * scaleX;
    const innerH = img.height * scaleY;
    const innerX = -img.crop.left * innerW;
    const innerY = -img.crop.top * innerH;
    const cssFilter = `brightness(${img.filters.brightness}%) contrast(${img.filters.contrast}%) saturate(${img.filters.saturation}%) grayscale(${img.filters.grayscale}%) sepia(${img.filters.sepia}%) blur(${img.filters.blur}px)`;

    return (
      <g transform={transform} opacity={el.opacity}>
        <defs>
          <clipPath id={clipId}>
            <rect width={img.width} height={img.height} rx={img.borderRadius || 0} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <image
            href={img.src}
            x={innerX}
            y={innerY}
            width={innerW}
            height={innerH}
            preserveAspectRatio={img.fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet'}
            style={{ filter: cssFilter }}
          />
        </g>
        {img.stroke && img.strokeWidth ? (
          <rect
            width={img.width}
            height={img.height}
            rx={img.borderRadius || 0}
            fill="none"
            stroke={img.stroke}
            strokeWidth={img.strokeWidth}
          />
        ) : null}
      </g>
    );
  }

  if (el.type === 'table') {
    const tb = el as TableElement;
    const rows = tb.rows.length || 1;
    const cols = tb.rows[0]?.length || 1;
    const rh = tb.height / rows;
    const cw = tb.width / cols;
    return (
      <g transform={transform} opacity={el.opacity}>
        {tb.rows.map((row, r) =>
          row.map((cell, c) => {
            const isHeader = tb.headerRow && r === 0;
            const fill = isHeader ? tb.headerBg : r % 2 === 0 ? tb.stripeBg : tb.cellBg;
            const color = isHeader ? tb.headerColor : tb.textColor;
            return (
              <g
                key={`${r}-${c}`}
                onDoubleClick={
                  onCellDoubleClick
                    ? (e) => {
                        e.stopPropagation();
                        onCellDoubleClick(tb.id, r, c);
                      }
                    : undefined
                }
              >
                <rect
                  x={c * cw}
                  y={r * rh}
                  width={cw}
                  height={rh}
                  fill={fill}
                  stroke={tb.borderColor}
                  strokeWidth={1}
                />
                <foreignObject x={c * cw + 4} y={r * rh + 2} width={Math.max(4, cw - 8)} height={Math.max(4, rh - 4)}>
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: `${tb.fontSize}px`,
                      fontWeight: isHeader ? 700 : 400,
                      color,
                      fontFamily: '"Public Sans", sans-serif',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      paddingLeft: '4px',
                      userSelect: 'none',
                    }}
                  >
                    {cell}
                  </div>
                </foreignObject>
              </g>
            );
          })
        )}
      </g>
    );
  }

  if (el.type === 'icon') {
    const ic = el as IconElement;
    const def = getIconById(ic.iconId);
    const sx = ic.width / 24;
    const sy = ic.height / 24;
    return (
      <g
        transform={`${transform} scale(${sx}, ${sy})`}
        opacity={el.opacity}
        fill="none"
        stroke={ic.color}
        strokeWidth={ic.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {renderIconPrimitives(def.paths)}
      </g>
    );
  }

  if (el.type === 'chart') {
    return (
      <g transform={transform} opacity={el.opacity}>
        {renderChartReact(el as ChartElement)}
      </g>
    );
  }

  if (el.type === 'connector') {
    const cn = el as ConnectorElement;
    const startId = `${idPrefix}-ms-${cn.id}`;
    const endId = `${idPrefix}-me-${cn.id}`;
    const renderMarker = (id: string, kind: ConnectorElement['endHead']) => {
      if (kind === 'arrow') {
        return (
          <marker id={id} markerWidth={10} markerHeight={10} refX={8} refY={5} orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill={cn.stroke} />
          </marker>
        );
      }
      if (kind === 'circle') {
        return (
          <marker id={id} markerWidth={8} markerHeight={8} refX={4} refY={4} orient="auto">
            <circle cx={4} cy={4} r={3} fill={cn.stroke} />
          </marker>
        );
      }
      if (kind === 'diamond') {
        return (
          <marker id={id} markerWidth={10} markerHeight={10} refX={5} refY={5} orient="auto">
            <path d="M 1 5 L 5 1 L 9 5 L 5 9 z" fill={cn.stroke} />
          </marker>
        );
      }
      return null;
    };
    return (
      <g transform={transform} opacity={el.opacity}>
        <defs>
          {renderMarker(startId, cn.startHead)}
          {renderMarker(endId, cn.endHead)}
        </defs>
        <path
          d={buildConnectorPathD(cn)}
          fill="none"
          stroke={cn.stroke}
          strokeWidth={cn.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={cn.dashed ? '8 5' : undefined}
          markerStart={cn.startHead !== 'none' ? `url(#${startId})` : undefined}
          markerEnd={cn.endHead !== 'none' ? `url(#${endId})` : undefined}
        />
        {/* Invisible wider hit target for easy dragging */}
        <path
          d={buildConnectorPathD(cn)}
          fill="none"
          stroke="transparent"
          strokeWidth={Math.max(18, cn.strokeWidth + 12)}
        />
      </g>
    );
  }

  if (el.type === 'path') {
    const pt = el as PathElement;
    return (
      <g transform={transform} opacity={el.opacity}>
        <path
          d={buildFreehandPathD(pt.points)}
          fill="none"
          stroke={pt.stroke}
          strokeWidth={pt.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  return null;
}

export function PageThumbnail({
  page,
  className = '',
  idPrefix = 'th',
}: {
  page: EditorPage;
  className?: string;
  idPrefix?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${page.width} ${page.height}`}
      className={`block w-full h-full bg-white ${className}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <rect width={page.width} height={page.height} fill={page.backgroundColor} />
      {page.elements.map((el) => (
        <ElementSvgNode key={el.id} el={el} idPrefix={`${idPrefix}-${page.id}`} />
      ))}
    </svg>
  );
}
