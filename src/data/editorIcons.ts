/**
 * Curated academic & scientific SVG icons (24x24 viewBox, stroke-based)
 * Embedded directly as SVG paths so PNG, JPG, SVG, and PDF exports remain 100% vector-sharp.
 */
export interface EditorIconDef {
  id: string;
  label: string;
  category: 'Académico' | 'Ciência' | 'Setas' | 'Geral';
  paths: string[]; // SVG primitives markup safe static strings
}

export const EDITOR_ICONS: EditorIconDef[] = [
  {
    id: 'graduation-cap',
    label: 'Formatura',
    category: 'Académico',
    paths: ['<path d="M22 10v6M2 10l10-5 10 5-10 5z"/>', '<path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5"/>'],
  },
  {
    id: 'book-open',
    label: 'Livro Aberto',
    category: 'Académico',
    paths: ['<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>', '<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'],
  },
  {
    id: 'award',
    label: 'Medalha',
    category: 'Académico',
    paths: ['<circle cx="12" cy="8" r="6"/>', '<path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'],
  },
  {
    id: 'file-text',
    label: 'Documento',
    category: 'Académico',
    paths: ['<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>', '<polyline points="14 2 14 8 20 8"/>', '<line x1="16" y1="13" x2="8" y2="13"/>', '<line x1="16" y1="17" x2="8" y2="17"/>'],
  },
  {
    id: 'clipboard',
    label: 'Prancheta',
    category: 'Académico',
    paths: ['<rect x="8" y="2" width="8" height="4" rx="1"/>', '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>', '<path d="M9 14l2 2 4-4"/>'],
  },
  {
    id: 'pencil',
    label: 'Lápis',
    category: 'Académico',
    paths: ['<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', '<path d="m15 5 4 4"/>'],
  },
  {
    id: 'lightbulb',
    label: 'Ideia',
    category: 'Académico',
    paths: ['<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>', '<path d="M9 18h6"/>', '<path d="M10 22h4"/>'],
  },
  {
    id: 'library',
    label: 'Biblioteca',
    category: 'Académico',
    paths: ['<path d="m16 6 4 14"/>', '<path d="M12 6v14"/>', '<path d="M8 8v12"/>', '<path d="M4 4v16"/>'],
  },
  {
    id: 'scale',
    label: 'Direito',
    category: 'Académico',
    paths: ['<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>', '<path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>', '<path d="M7 21h10"/>', '<path d="M12 3v18"/>', '<path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>'],
  },
  {
    id: 'flask',
    label: 'Química',
    category: 'Ciência',
    paths: ['<path d="M10 2v7.31L4.6 18.2A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.8L14 9.31V2"/>', '<path d="M8.5 2h7"/>', '<path d="M7 16h10"/>'],
  },
  {
    id: 'atom',
    label: 'Átomo',
    category: 'Ciência',
    paths: ['<circle cx="12" cy="12" r="1"/>', '<path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/>', '<path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/>'],
  },
  {
    id: 'microscope',
    label: 'Microscópio',
    category: 'Ciência',
    paths: ['<path d="M6 18h8"/>', '<path d="M3 22h18"/>', '<path d="M14 22a7 7 0 1 0 0-14h-1"/>', '<path d="M9 14h2"/>', '<path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/>', '<path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>'],
  },
  {
    id: 'dna',
    label: 'ADN',
    category: 'Ciência',
    paths: ['<path d="M2 15c6.667-6 13.333 0 20-6"/>', '<path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/>', '<path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/>', '<path d="M2 9c6.667 6 13.333 0 20 6"/>'],
  },
  {
    id: 'heart-pulse',
    label: 'Saúde',
    category: 'Ciência',
    paths: ['<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>', '<path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>'],
  },
  {
    id: 'sigma',
    label: 'Matemática',
    category: 'Ciência',
    paths: ['<path d="M18 7V4H6l6 8-6 8h12v-3"/>'],
  },
  {
    id: 'compass',
    label: 'Geometria',
    category: 'Ciência',
    paths: ['<circle cx="12" cy="5" r="2"/>', '<path d="m14 7 5 14"/>', '<path d="m10 7-5 14"/>', '<path d="M7 15h10"/>'],
  },
  {
    id: 'cpu',
    label: 'Informática',
    category: 'Ciência',
    paths: ['<rect x="4" y="4" width="16" height="16" rx="2"/>', '<rect x="9" y="9" width="6" height="6"/>', '<path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>'],
  },
  {
    id: 'globe',
    label: 'Globo',
    category: 'Ciência',
    paths: ['<circle cx="12" cy="12" r="10"/>', '<path d="M2 12h20"/>', '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'],
  },
  {
    id: 'bar-chart',
    label: 'Estatística',
    category: 'Ciência',
    paths: ['<line x1="12" y1="20" x2="12" y2="10"/>', '<line x1="18" y1="20" x2="18" y2="4"/>', '<line x1="6" y1="20" x2="6" y2="16"/>'],
  },
  {
    id: 'trending-up',
    label: 'Crescimento',
    category: 'Ciência',
    paths: ['<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>', '<polyline points="16 7 22 7 22 13"/>'],
  },
  {
    id: 'arrow-right',
    label: 'Seta Direita',
    category: 'Setas',
    paths: ['<line x1="5" y1="12" x2="19" y2="12"/>', '<polyline points="12 5 19 12 12 19"/>'],
  },
  {
    id: 'arrow-down',
    label: 'Seta Baixo',
    category: 'Setas',
    paths: ['<line x1="12" y1="5" x2="12" y2="19"/>', '<polyline points="19 12 12 19 5 12"/>'],
  },
  {
    id: 'refresh',
    label: 'Ciclo',
    category: 'Setas',
    paths: ['<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>', '<path d="M3 3v5h5"/>'],
  },
  {
    id: 'target',
    label: 'Objectivo',
    category: 'Geral',
    paths: ['<circle cx="12" cy="12" r="10"/>', '<circle cx="12" cy="12" r="6"/>', '<circle cx="12" cy="12" r="2"/>'],
  },
  {
    id: 'check-circle',
    label: 'Concluído',
    category: 'Geral',
    paths: ['<circle cx="12" cy="12" r="10"/>', '<path d="m9 12 2 2 4-4"/>'],
  },
  {
    id: 'alert-triangle',
    label: 'Atenção',
    category: 'Geral',
    paths: ['<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>', '<line x1="12" y1="9" x2="12" y2="13"/>', '<line x1="12" y1="17" x2="12.01" y2="17"/>'],
  },
  {
    id: 'clock',
    label: 'Tempo',
    category: 'Geral',
    paths: ['<circle cx="12" cy="12" r="10"/>', '<polyline points="12 6 12 12 16 14"/>'],
  },
  {
    id: 'calendar',
    label: 'Calendário',
    category: 'Geral',
    paths: ['<rect x="3" y="4" width="18" height="18" rx="2"/>', '<line x1="16" y1="2" x2="16" y2="6"/>', '<line x1="8" y1="2" x2="8" y2="6"/>', '<line x1="3" y1="10" x2="21" y2="10"/>'],
  },
  {
    id: 'users',
    label: 'Equipa',
    category: 'Geral',
    paths: ['<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>', '<circle cx="9" cy="7" r="4"/>', '<path d="M22 21v-2a4 4 0 0 0-3-3.87"/>', '<path d="M16 3.13a4 4 0 0 1 0 7.75"/>'],
  },
  {
    id: 'shield-check',
    label: 'Validação',
    category: 'Geral',
    paths: ['<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '<path d="m9 12 2 2 4-4"/>'],
  },
  {
    id: 'star',
    label: 'Destaque',
    category: 'Geral',
    paths: ['<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'],
  },
  {
    id: 'bookmark',
    label: 'Marcador',
    category: 'Geral',
    paths: ['<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'],
  },
  {
    id: 'layers',
    label: 'Estrutura',
    category: 'Geral',
    paths: ['<polygon points="12 2 2 7 12 12 22 7 12 2"/>', '<polyline points="2 17 12 22 22 17"/>', '<polyline points="2 12 12 17 22 12"/>'],
  },
  {
    id: 'search',
    label: 'Pesquisa',
    category: 'Geral',
    paths: ['<circle cx="11" cy="11" r="8"/>', '<line x1="21" y1="21" x2="16.65" y2="16.65"/>'],
  },
  {
    id: 'zap',
    label: 'Energia',
    category: 'Ciência',
    paths: ['<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'],
  },
  {
    id: 'building',
    label: 'Instituição',
    category: 'Académico',
    paths: ['<rect x="4" y="2" width="16" height="20" rx="2"/>', '<path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>'],
  },
];

export function getIconById(id: string): EditorIconDef {
  return EDITOR_ICONS.find((i) => i.id === id) || EDITOR_ICONS[0];
}
