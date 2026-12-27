export type EditorRole = 'estudante' | 'professor';

export type PagePresetId =
  | 'a4-portrait'
  | 'a4-landscape'
  | 'slide-16-9'
  | 'poster-a3'
  | 'infographic-tall'
  | 'certificate'
  | 'square-post'
  | 'custom';

export interface PagePreset {
  id: PagePresetId;
  label: string;
  width: number;
  height: number;
  description: string;
}

export const PAGE_PRESETS: PagePreset[] = [
  { id: 'a4-portrait', label: 'A4 Vertical', width: 794, height: 1123, description: '210 × 297 mm · Trabalhos, capas, fichas' },
  { id: 'a4-landscape', label: 'A4 Horizontal', width: 1123, height: 794, description: '297 × 210 mm · Horários, certificados' },
  { id: 'slide-16-9', label: 'Apresentação 16:9', width: 1280, height: 720, description: 'Slides universitários e TCC' },
  { id: 'poster-a3', label: 'Cartaz Científico', width: 842, height: 1191, description: 'Proporção A3 vertical' },
  { id: 'infographic-tall', label: 'Infográfico', width: 794, height: 1320, description: 'Formato vertical para leitura' },
  { id: 'certificate', label: 'Certificado', width: 1123, height: 794, description: 'A4 horizontal institucional' },
  { id: 'square-post', label: 'Resumo Quadrado', width: 1080, height: 1080, description: '1:1 · Cartões de estudo e redes' },
];

export type ElementType =
  | 'text'
  | 'shape'
  | 'image'
  | 'table'
  | 'icon'
  | 'chart'
  | 'connector'
  | 'path';

export type ShapeKind =
  | 'rect'
  | 'rounded-rect'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'hexagon'
  | 'star'
  | 'callout'
  | 'line';

export type ChartKind = 'bar' | 'line' | 'pie' | 'donut';

export type ConnectorStyle = 'straight' | 'curved' | 'elbow';
export type ArrowHeadKind = 'none' | 'arrow' | 'circle' | 'diamond';

export interface ChartDatum {
  id: string;
  label: string;
  value: number;
  color: string;
}

export interface ImageFilters {
  brightness: number; // 0-200, default 100
  contrast: number; // 0-200, default 100
  saturation: number; // 0-200, default 100
  grayscale: number; // 0-100, default 0
  sepia: number; // 0-100, default 0
  blur: number; // 0-10 px, default 0
}

export interface ImageCrop {
  top: number; // 0-0.45
  right: number;
  bottom: number;
  left: number;
}

export interface EditorElementBase {
  id: string;
  type: ElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0-1
  locked: boolean;
  lockedByTeacher?: boolean;
  visible: boolean;
  groupId?: string | null;
}

export interface TextElement extends EditorElementBase {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: 400 | 500 | 600 | 700 | 800;
  fontStyle: 'normal' | 'italic';
  textDecoration: 'none' | 'underline';
  textAlign: 'left' | 'center' | 'right';
  lineHeight: number;
  letterSpacing: number;
  color: string;
  backgroundColor?: string;
  padding?: number;
  borderRadius?: number;
}

export interface ShapeElement extends EditorElementBase {
  type: 'shape';
  shape: ShapeKind;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius?: number;
  dashed?: boolean;
  shadow?: boolean;
}

export interface ImageElement extends EditorElementBase {
  type: 'image';
  src: string;
  alt: string;
  fit: 'cover' | 'contain';
  borderRadius: number;
  filters: ImageFilters;
  crop: ImageCrop;
  stroke?: string;
  strokeWidth?: number;
}

export interface TableElement extends EditorElementBase {
  type: 'table';
  rows: string[][];
  headerRow: boolean;
  headerBg: string;
  headerColor: string;
  cellBg: string;
  stripeBg: string;
  textColor: string;
  borderColor: string;
  fontSize: number;
}

export interface IconElement extends EditorElementBase {
  type: 'icon';
  iconId: string;
  color: string;
  strokeWidth: number;
}

export interface ChartElement extends EditorElementBase {
  type: 'chart';
  chartKind: ChartKind;
  title: string;
  data: ChartDatum[];
  showValues: boolean;
  showLegend: boolean;
  backgroundColor: string;
  textColor: string;
  gridColor: string;
}

export interface ConnectorElement extends EditorElementBase {
  type: 'connector';
  style: ConnectorStyle;
  startHead: ArrowHeadKind;
  endHead: ArrowHeadKind;
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
  /** Direction within bounding box */
  direction: 'lr' | 'rl' | 'tl-br' | 'bl-tr' | 'tb' | 'bt';
}

export interface PathPoint {
  x: number;
  y: number;
}

export interface PathElement extends EditorElementBase {
  type: 'path';
  /** Normalized or local coordinates relative to element (x, y) */
  points: PathPoint[];
  stroke: string;
  strokeWidth: number;
  tool: 'pen' | 'highlighter';
}

export type EditorElement =
  | TextElement
  | ShapeElement
  | ImageElement
  | TableElement
  | IconElement
  | ChartElement
  | ConnectorElement
  | PathElement;

export interface EditorPage {
  id: string;
  name: string;
  width: number;
  height: number;
  backgroundColor: string;
  elements: EditorElement[];
}

export type TemplateCategory =
  | 'Todos'
  | 'Capas'
  | 'Apresentações'
  | 'Ciência'
  | 'Diagramas'
  | 'Estudo'
  | 'Certificados'
  | 'Horários';

export interface EditorTemplate {
  id: string;
  title: string;
  description: string;
  category: Exclude<TemplateCategory, 'Todos'>;
  preset: PagePresetId;
  recommendedFor: 'estudante' | 'professor' | 'ambos';
  pages: EditorPage[];
}

export interface EditorProject {
  id: string;
  title: string;
  category: Exclude<TemplateCategory, 'Todos'>;
  subjectTag: string;
  ownerRole: EditorRole;
  preset: PagePresetId;
  pages: EditorPage[];
  activePageId: string;
  isOfficialTemplate?: boolean;
  updatedAt: string;
  createdAt: string;
}

export type StudioToolTab =
  | 'templates'
  | 'text'
  | 'elements'
  | 'tables'
  | 'charts'
  | 'icons'
  | 'images'
  | 'draw'
  | 'layers';

export type ActiveCanvasTool = 'select' | 'hand' | 'pen' | 'highlighter' | 'eraser';

export interface SnapGuide {
  orientation: 'v' | 'h';
  position: number;
}

export const DEFAULT_IMAGE_FILTERS: ImageFilters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  grayscale: 0,
  sepia: 0,
  blur: 0,
};

export const DEFAULT_IMAGE_CROP: ImageCrop = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

export const EDITOR_FONT_OPTIONS = [
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { label: 'Public Sans', value: '"Public Sans", system-ui, sans-serif' },
  { label: 'IBM Plex Mono', value: '"IBM Plex Mono", ui-monospace, monospace' },
  { label: 'Georgia (Clássica)', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Trebuchet / Sans', value: '"Trebuchet MS", system-ui, sans-serif' },
];

export const EDITOR_PALETTE = [
  '#0E4D8B',
  '#1B6FB8',
  '#0A2542',
  '#1E293B',
  '#475569',
  '#94A3B8',
  '#FFFFFF',
  '#F8FAFC',
  '#D97706',
  '#B45309',
  '#059669',
  '#0D9488',
  '#DC2626',
  '#BE123C',
  '#7C3AED',
  '#4F46E5',
];

export function uid(prefix = 'el'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}
