import {
  ChartElement,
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
  ShapeElement,
  TableElement,
  TextElement,
  uid,
} from './editorTypes';
import { ASSETS } from './mockData';

const SANS = '"Public Sans", system-ui, sans-serif';
const DISPLAY = '"Plus Jakarta Sans", system-ui, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SERIF = 'Georgia, "Times New Roman", serif';

function txt(p: Partial<TextElement> & { text: string; x: number; y: number; width: number; height: number }): TextElement {
  return {
    id: uid('txt'),
    type: 'text',
    name: p.name || p.text.slice(0, 22),
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    fontFamily: SANS,
    fontSize: 16,
    fontWeight: 400,
    fontStyle: 'normal',
    textDecoration: 'none',
    textAlign: 'left',
    lineHeight: 1.35,
    letterSpacing: 0,
    color: '#0F172A',
    padding: 4,
    borderRadius: 6,
    ...p,
  };
}

function shp(p: Partial<ShapeElement> & { x: number; y: number; width: number; height: number }): ShapeElement {
  return {
    id: uid('shp'),
    type: 'shape',
    name: p.name || 'Forma',
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    shape: 'rect',
    fill: '#0E4D8B',
    stroke: 'transparent',
    strokeWidth: 0,
    cornerRadius: 0,
    ...p,
  };
}

function ico(p: Partial<IconElement> & { iconId: string; x: number; y: number; width: number; height: number }): IconElement {
  return {
    id: uid('ico'),
    type: 'icon',
    name: p.name || `Ícone ${p.iconId}`,
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    color: '#0E4D8B',
    strokeWidth: 1.9,
    ...p,
  };
}

function imgEl(p: Partial<ImageElement> & { src: string; x: number; y: number; width: number; height: number }): ImageElement {
  return {
    id: uid('img'),
    type: 'image',
    name: p.name || 'Imagem',
    alt: p.alt || 'Imagem académica',
    fit: 'cover',
    borderRadius: 10,
    filters: { ...DEFAULT_IMAGE_FILTERS },
    crop: { ...DEFAULT_IMAGE_CROP },
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    ...p,
  };
}

function tbl(p: Partial<TableElement> & { rows: string[][]; x: number; y: number; width: number; height: number }): TableElement {
  return {
    id: uid('tbl'),
    type: 'table',
    name: p.name || 'Tabela',
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    headerRow: true,
    headerBg: '#0E4D8B',
    headerColor: '#FFFFFF',
    cellBg: '#FFFFFF',
    stripeBg: '#F1F5F9',
    textColor: '#1E293B',
    borderColor: '#CBD5E1',
    fontSize: 12,
    ...p,
  };
}

function cht(p: Partial<ChartElement> & { x: number; y: number; width: number; height: number }): ChartElement {
  return {
    id: uid('cht'),
    type: 'chart',
    name: p.name || 'Gráfico',
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    chartKind: 'bar',
    title: 'Resultados',
    showValues: true,
    showLegend: true,
    backgroundColor: '#FFFFFF',
    textColor: '#0F172A',
    gridColor: '#E2E8F0',
    data: [
      { id: uid('d'), label: '1.º Trim', value: 14, color: '#0E4D8B' },
      { id: uid('d'), label: '2.º Trim', value: 16, color: '#1B6FB8' },
      { id: uid('d'), label: '3.º Trim', value: 18, color: '#D97706' },
      { id: uid('d'), label: '4.º Trim', value: 17, color: '#059669' },
    ],
    ...p,
  };
}

function conn(p: Partial<ConnectorElement> & { x: number; y: number; width: number; height: number }): ConnectorElement {
  return {
    id: uid('con'),
    type: 'connector',
    name: p.name || 'Conector',
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    style: 'straight',
    startHead: 'none',
    endHead: 'arrow',
    stroke: '#0E4D8B',
    strokeWidth: 2.5,
    direction: 'lr',
    ...p,
  };
}

export const EDITOR_TEMPLATES: EditorTemplate[] = [
  // 1. Capa de trabalho académico (A4 Portrait)
  {
    id: 'tpl-capa-academica',
    title: 'Capa de Trabalho Académico',
    description: 'Formato A4 formal para relatórios, frequências e trabalhos universitários em Angola.',
    category: 'Capas',
    preset: 'a4-portrait',
    recommendedFor: 'estudante',
    pages: [
      {
        id: uid('pg'),
        name: 'Capa Principal',
        width: 794,
        height: 1123,
        backgroundColor: '#FFFFFF',
        elements: [
          shp({ name: 'Faixa Lateral', x: 0, y: 0, width: 22, height: 1123, fill: '#0E4D8B', lockedByTeacher: true }),
          shp({ name: 'Filete Dourado', x: 22, y: 0, width: 6, height: 1123, fill: '#D97706', lockedByTeacher: true }),
          ico({ name: 'Emblema', iconId: 'graduation-cap', x: 365, y: 84, width: 64, height: 64, color: '#0E4D8B' }),
          txt({ name: 'Instituição', text: 'UNIVERSIDADE AGOSTINHO NETO\nFACULDADE DE ENGENHARIA\nDepartamento de Ciências da Computação', x: 100, y: 164, width: 594, height: 84, fontFamily: DISPLAY, fontSize: 15, fontWeight: 700, textAlign: 'center', color: '#0E4D8B', lineHeight: 1.55 }),
          shp({ name: 'Linha Divisória', x: 220, y: 274, width: 354, height: 2, fill: '#CBD5E1' }),
          txt({ name: 'Categoria', text: 'TRABALHO DE DISCIPLINA · ALGORITMOS E ESTRUTURAS DE DADOS', x: 90, y: 390, width: 614, height: 28, fontFamily: MONO, fontSize: 11, fontWeight: 600, textAlign: 'center', color: '#B45309', letterSpacing: 1.2 }),
          txt({ name: 'Título Principal', text: 'Análise Comparativa de Algoritmos de Ordenação em Grandes Conjuntos de Dados', x: 86, y: 440, width: 622, height: 150, fontFamily: DISPLAY, fontSize: 32, fontWeight: 800, textAlign: 'center', color: '#0F172A', lineHeight: 1.22 }),
          txt({ name: 'Subtítulo', text: 'Estudo teórico e experimental com aplicação prática em sistemas académicos digitais', x: 120, y: 608, width: 554, height: 54, fontFamily: SANS, fontSize: 16, fontWeight: 400, textAlign: 'center', color: '#475569' }),
          shp({ name: 'Bloco Autor', x: 120, y: 760, width: 554, height: 170, shape: 'rounded-rect', cornerRadius: 14, fill: '#F8FAFC', stroke: '#E2E8F0', strokeWidth: 1.5 }),
          txt({ name: 'Dados do Autor', text: 'Estudante: Nádia Fernandes  ·  N.º 20240184\nCurso: Engenharia Informática  ·  2.º Ano\nDocente: Prof. Dr. António Mateus\nAno Lectivo: 2025 / 2026', x: 154, y: 786, width: 486, height: 120, fontFamily: SANS, fontSize: 15, fontWeight: 500, color: '#1E293B', lineHeight: 1.8 }),
          txt({ name: 'Local e Data', text: 'LUANDA · 2026', x: 200, y: 1030, width: 394, height: 32, fontFamily: MONO, fontSize: 12, fontWeight: 600, textAlign: 'center', color: '#64748B', letterSpacing: 1.5 }),
        ],
      },
    ],
  },

  // 2. Apresentação universitária (16:9, 3 páginas)
  {
    id: 'tpl-apresentacao-uni',
    title: 'Apresentação Universitária',
    description: 'Conjunto de 3 diapositivos 16:9 prontos com capa, gráfico de resultados e conclusões.',
    category: 'Apresentações',
    preset: 'slide-16-9',
    recommendedFor: 'ambos',
    pages: [
      {
        id: uid('pg'),
        name: '1. Capa',
        width: 1280,
        height: 720,
        backgroundColor: '#0A2542',
        elements: [
          shp({ name: 'Acento Dourado', x: 80, y: 180, width: 64, height: 6, fill: '#D97706', cornerRadius: 3 }),
          txt({ name: 'Disciplina', text: 'SEMINÁRIO DE ENGENHARIA · 2026', x: 80, y: 208, width: 520, height: 28, fontFamily: MONO, fontSize: 13, fontWeight: 600, color: '#FBBF24', letterSpacing: 1.2 }),
          txt({ name: 'Título do Slide', text: 'Energia Solar Descentralizada em Comunidades Rurais', x: 80, y: 256, width: 620, height: 170, fontFamily: DISPLAY, fontSize: 48, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.12 }),
          txt({ name: 'Autores', text: 'Grupo 04 · Edmilson Costa, Nádia Fernandes e Teresa Domingos\nUniversidade Católica de Angola · Luanda', x: 80, y: 465, width: 580, height: 68, fontFamily: SANS, fontSize: 18, color: '#CBD5E1', lineHeight: 1.55 }),
          imgEl({ name: 'Foto Campus', src: ASSETS.heroCampus, x: 750, y: 110, width: 460, height: 500, borderRadius: 20, alt: 'Campus universitário em Luanda' }),
        ],
      },
      {
        id: uid('pg'),
        name: '2. Resultados',
        width: 1280,
        height: 720,
        backgroundColor: '#F8FAFC',
        elements: [
          shp({ name: 'Topo', x: 0, y: 0, width: 1280, height: 12, fill: '#0E4D8B' }),
          txt({ name: 'Secção', text: '02. DADOS E ANÁLISE', x: 72, y: 52, width: 400, height: 24, fontFamily: MONO, fontSize: 12, fontWeight: 600, color: '#0E4D8B' }),
          txt({ name: 'Título', text: 'Rendimento Médio por Província', x: 72, y: 80, width: 700, height: 50, fontFamily: DISPLAY, fontSize: 34, fontWeight: 800, color: '#0F172A' }),
          cht({
            name: 'Gráfico Rendimento',
            x: 72,
            y: 164,
            width: 720,
            height: 460,
            chartKind: 'bar',
            title: 'Horas de sol útil / dia (média anual)',
            data: [
              { id: uid('d'), label: 'Luanda', value: 7.4, color: '#0E4D8B' },
              { id: uid('d'), label: 'Benguela', value: 8.1, color: '#1B6FB8' },
              { id: uid('d'), label: 'Huíla', value: 8.6, color: '#D97706' },
              { id: uid('d'), label: 'Namibe', value: 9.2, color: '#059669' },
            ],
          }),
          shp({ name: 'Painel Síntese', x: 830, y: 164, width: 378, height: 460, shape: 'rounded-rect', cornerRadius: 16, fill: '#FFFFFF', stroke: '#E2E8F0', strokeWidth: 1.5 }),
          txt({ name: 'Título Síntese', text: 'Principais Conclusões', x: 862, y: 196, width: 314, height: 34, fontFamily: DISPLAY, fontSize: 20, fontWeight: 700, color: '#0E4D8B' }),
          txt({ name: 'Pontos', text: '• A região sul apresenta radiação solar constante acima de 8 horas úteis diárias.\n\n• Sistemas autónomos reduzem custos de diesel em até 62% em escolas rurais.\n\n• Recomenda-se armazenamento com baterias de lítio de ciclo profundo.', x: 862, y: 248, width: 314, height: 320, fontFamily: SANS, fontSize: 16, color: '#334155', lineHeight: 1.6 }),
        ],
      },
      {
        id: uid('pg'),
        name: '3. Conclusão',
        width: 1280,
        height: 720,
        backgroundColor: '#FFFFFF',
        elements: [
          shp({ name: 'Fundo Lateral', x: 0, y: 0, width: 420, height: 720, fill: '#0E4D8B' }),
          txt({ name: 'Etiqueta', text: 'ENCERRAMENTO', x: 64, y: 240, width: 300, height: 26, fontFamily: MONO, fontSize: 13, fontWeight: 600, color: '#FBBF24' }),
          txt({ name: 'Obrigado', text: 'Obrigado pela Atenção', x: 64, y: 280, width: 320, height: 140, fontFamily: DISPLAY, fontSize: 44, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.15 }),
          txt({ name: 'Contacto', text: 'grupo04.energia@ucan.demo.ao', x: 64, y: 452, width: 320, height: 30, fontFamily: SANS, fontSize: 15, color: '#DCEBF8' }),
          txt({ name: 'Próximos Passos', text: 'Próximas Etapas da Investigação', x: 492, y: 150, width: 680, height: 46, fontFamily: DISPLAY, fontSize: 30, fontWeight: 700, color: '#0F172A' }),
          tbl({
            name: 'Cronograma',
            x: 492,
            y: 230,
            width: 700,
            height: 290,
            rows: [
              ['Fase', 'Actividade', 'Prazo', 'Estado'],
              ['Fase 1', 'Levantamento de campo em Lubango', 'Abril 2026', 'Concluído'],
              ['Fase 2', 'Prototipagem do inversor solar', 'Maio 2026', 'Em curso'],
              ['Fase 3', 'Testes de carga em laboratório', 'Junho 2026', 'Planeado'],
              ['Fase 4', 'Redacção final e defesa pública', 'Julho 2026', 'Planeado'],
            ],
            fontSize: 14,
          }),
        ],
      },
    ],
  },

  // 3. Cartaz científico (A3 Portrait)
  {
    id: 'tpl-cartaz-cientifico',
    title: 'Cartaz Científico',
    description: 'Poster estruturado para jornadas científicas: resumo, metodologia, gráfico e conclusões.',
    category: 'Ciência',
    preset: 'poster-a3',
    recommendedFor: 'ambos',
    pages: [
      {
        id: uid('pg'),
        name: 'Cartaz A3',
        width: 842,
        height: 1191,
        backgroundColor: '#F1F5F9',
        elements: [
          shp({ name: 'Cabeçalho', x: 0, y: 0, width: 842, height: 184, fill: '#0A2542' }),
          ico({ name: 'Ícone Ciência', iconId: 'microscope', x: 44, y: 52, width: 58, height: 58, color: '#FBBF24' }),
          txt({ name: 'Título Cartaz', text: 'Impacto da Qualidade da Água na Saúde Escolar em Luanda', x: 124, y: 36, width: 674, height: 90, fontFamily: DISPLAY, fontSize: 30, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.18 }),
          txt({ name: 'Autores Cartaz', text: 'M. Silva · C. Mateus · L. Bernardo  |  Jornadas Científicas 2026  |  Faculdade de Ciências', x: 124, y: 132, width: 674, height: 30, fontFamily: SANS, fontSize: 14, color: '#CBD5E1' }),
          shp({ name: 'Card Resumo', x: 36, y: 214, width: 374, height: 240, shape: 'rounded-rect', cornerRadius: 12, fill: '#FFFFFF', stroke: '#CBD5E1', strokeWidth: 1 }),
          txt({ name: 'H Resumo', text: '1. Resumo', x: 58, y: 234, width: 330, height: 30, fontFamily: DISPLAY, fontSize: 18, fontWeight: 700, color: '#0E4D8B' }),
          txt({ name: 'Texto Resumo', text: 'Foram analisadas 42 amostras de água potável em 14 escolas secundárias durante o primeiro semestre de 2026. Os resultados indicam melhoria significativa nos pontos com filtração por carvão activado.', x: 58, y: 274, width: 330, height: 150, fontFamily: SANS, fontSize: 14, color: '#334155', lineHeight: 1.55 }),
          shp({ name: 'Card Metodologia', x: 432, y: 214, width: 374, height: 240, shape: 'rounded-rect', cornerRadius: 12, fill: '#FFFFFF', stroke: '#CBD5E1', strokeWidth: 1 }),
          txt({ name: 'H Metodologia', text: '2. Metodologia', x: 454, y: 234, width: 330, height: 30, fontFamily: DISPLAY, fontSize: 18, fontWeight: 700, color: '#0E4D8B' }),
          txt({ name: 'Texto Metodologia', text: '• Recolha aleatória estratificada por distrito\n• Análise de pH, turbidez e cloro residual\n• Questionário de hábitos de higiene aplicado a 420 estudantes\n• Tratamento estatístico em software livre', x: 454, y: 274, width: 330, height: 160, fontFamily: SANS, fontSize: 14, color: '#334155', lineHeight: 1.6 }),
          cht({
            name: 'Gráfico Amostras',
            x: 36,
            y: 482,
            width: 770,
            height: 360,
            chartKind: 'bar',
            title: '3. Conformidade das Amostras por Parâmetro (%)',
            data: [
              { id: uid('d'), label: 'pH', value: 92, color: '#0E4D8B' },
              { id: uid('d'), label: 'Turbidez', value: 78, color: '#1B6FB8' },
              { id: uid('d'), label: 'Cloro', value: 84, color: '#0D9488' },
              { id: uid('d'), label: 'Cor', value: 95, color: '#059669' },
              { id: uid('d'), label: 'Odor', value: 89, color: '#D97706' },
            ],
          }),
          tbl({
            name: 'Tabela Síntese',
            x: 36,
            y: 868,
            width: 470,
            height: 180,
            rows: [
              ['Indicador', 'Sem Filtro', 'Com Filtro', 'Meta'],
              ['Turbidez (UNT)', '6.4', '1.2', '< 2.0'],
              ['pH médio', '6.7', '7.1', '6.5 - 8.5'],
              ['Conformidade', '64%', '94%', '> 90%'],
            ],
            fontSize: 13,
          }),
          shp({ name: 'Card Conclusão', x: 526, y: 868, width: 280, height: 180, shape: 'rounded-rect', cornerRadius: 12, fill: '#0E4D8B' }),
          txt({ name: 'H Conclusão', text: '4. Conclusão', x: 548, y: 888, width: 236, height: 28, fontFamily: DISPLAY, fontSize: 18, fontWeight: 700, color: '#FFFFFF' }),
          txt({ name: 'Texto Conclusão', text: 'A manutenção preventiva trimestral elevou a conformidade sanitária em 30 pontos percentuais.', x: 548, y: 926, width: 236, height: 100, fontFamily: SANS, fontSize: 14, color: '#EFF6FC', lineHeight: 1.55 }),
          txt({ name: 'Referências', text: 'Referências: Organização Mundial da Saúde (2024) · Normas Angolanas de Água Potável · Dados demonstrativos.', x: 36, y: 1084, width: 770, height: 48, fontFamily: SANS, fontSize: 12, color: '#64748B', textAlign: 'center' }),
        ],
      },
    ],
  },

  // 4. Infográfico educativo
  {
    id: 'tpl-infografico',
    title: 'Infográfico Educativo',
    description: 'Layout vertical com etapas numeradas, ícones e gráfico comparativo para revisão visual.',
    category: 'Estudo',
    preset: 'infographic-tall',
    recommendedFor: 'ambos',
    pages: [
      {
        id: uid('pg'),
        name: 'Infográfico',
        width: 794,
        height: 1320,
        backgroundColor: '#FFFFFF',
        elements: [
          shp({ name: 'Topo', x: 0, y: 0, width: 794, height: 208, fill: '#0E4D8B' }),
          txt({ name: 'Kicker', text: 'GUIA VISUAL DE ESTUDO', x: 64, y: 42, width: 666, height: 24, fontFamily: MONO, fontSize: 12, fontWeight: 600, color: '#FBBF24', textAlign: 'center' }),
          txt({ name: 'Título', text: 'Como Preparar-se para os Exames de Admissão', x: 64, y: 74, width: 666, height: 92, fontFamily: DISPLAY, fontSize: 34, fontWeight: 800, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.18 }),
          shp({ name: 'Step 1 bg', x: 56, y: 248, width: 682, height: 128, shape: 'rounded-rect', cornerRadius: 16, fill: '#F8FAFC', stroke: '#E2E8F0', strokeWidth: 1.5 }),
          shp({ name: 'Step 1 badge', x: 80, y: 276, width: 68, height: 68, shape: 'circle', fill: '#0E4D8B' }),
          txt({ name: 'Step 1 num', text: '01', x: 80, y: 294, width: 68, height: 34, fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, color: '#FFFFFF', textAlign: 'center' }),
          txt({ name: 'Step 1 t', text: 'Diagnóstico Inicial de Conteúdos', x: 174, y: 274, width: 470, height: 30, fontFamily: DISPLAY, fontSize: 20, fontWeight: 700, color: '#0F172A' }),
          txt({ name: 'Step 1 d', text: 'Resolva uma prova anterior completa para mapear pontos fortes e tópicos prioritários.', x: 174, y: 308, width: 470, height: 48, fontFamily: SANS, fontSize: 14, color: '#475569' }),
          ico({ name: 'Step 1 ico', iconId: 'target', x: 664, y: 290, width: 40, height: 40, color: '#0E4D8B' }),

          shp({ name: 'Step 2 bg', x: 56, y: 398, width: 682, height: 128, shape: 'rounded-rect', cornerRadius: 16, fill: '#F8FAFC', stroke: '#E2E8F0', strokeWidth: 1.5 }),
          shp({ name: 'Step 2 badge', x: 80, y: 426, width: 68, height: 68, shape: 'circle', fill: '#D97706' }),
          txt({ name: 'Step 2 num', text: '02', x: 80, y: 444, width: 68, height: 34, fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, color: '#FFFFFF', textAlign: 'center' }),
          txt({ name: 'Step 2 t', text: 'Revisão Activa com Resumos e Cartões', x: 174, y: 424, width: 470, height: 30, fontFamily: DISPLAY, fontSize: 20, fontWeight: 700, color: '#0F172A' }),
          txt({ name: 'Step 2 d', text: 'Use mapas mentais, flashcards e exercícios curtos em sessões focadas de 45 minutos.', x: 174, y: 458, width: 470, height: 48, fontFamily: SANS, fontSize: 14, color: '#475569' }),
          ico({ name: 'Step 2 ico', iconId: 'book-open', x: 664, y: 440, width: 40, height: 40, color: '#D97706' }),

          shp({ name: 'Step 3 bg', x: 56, y: 548, width: 682, height: 128, shape: 'rounded-rect', cornerRadius: 16, fill: '#F8FAFC', stroke: '#E2E8F0', strokeWidth: 1.5 }),
          shp({ name: 'Step 3 badge', x: 80, y: 576, width: 68, height: 68, shape: 'circle', fill: '#059669' }),
          txt({ name: 'Step 3 num', text: '03', x: 80, y: 594, width: 68, height: 34, fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, color: '#FFFFFF', textAlign: 'center' }),
          txt({ name: 'Step 3 t', text: 'Simulados Cronometrados Semanais', x: 174, y: 574, width: 470, height: 30, fontFamily: DISPLAY, fontSize: 20, fontWeight: 700, color: '#0F172A' }),
          txt({ name: 'Step 3 d', text: 'Treine gestão de tempo e reveja detalhadamente todas as questões erradas.', x: 174, y: 608, width: 470, height: 48, fontFamily: SANS, fontSize: 14, color: '#475569' }),
          ico({ name: 'Step 3 ico', iconId: 'clock', x: 664, y: 590, width: 40, height: 40, color: '#059669' }),

          cht({
            name: 'Gráfico Tempo',
            x: 56,
            y: 720,
            width: 682,
            height: 360,
            chartKind: 'donut',
            title: 'Distribuição Recomendada do Tempo Semanal (%)',
            data: [
              { id: uid('d'), label: 'Exercícios', value: 40, color: '#0E4D8B' },
              { id: uid('d'), label: 'Simulados', value: 25, color: '#D97706' },
              { id: uid('d'), label: 'Teoria', value: 20, color: '#0D9488' },
              { id: uid('d'), label: 'Revisão', value: 15, color: '#4F46E5' },
            ],
          }),
          shp({ name: 'Rodapé', x: 56, y: 1126, width: 682, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#EFF6FC', stroke: '#B9D7F0', strokeWidth: 1 }),
          txt({ name: 'Dica Final', text: 'Dica de Ouro: Dormir 7 a 8 horas na véspera da prova consolida a memória de longo prazo e reduz erros de interpretação.', x: 88, y: 1152, width: 618, height: 60, fontFamily: SANS, fontSize: 16, fontWeight: 600, color: '#0E4D8B', textAlign: 'center', lineHeight: 1.5 }),
        ],
      },
    ],
  },

  // 5. Mapa mental
  {
    id: 'tpl-mapa-mental',
    title: 'Mapa Mental',
    description: 'Esquema radial com tema central e 5 ramos conectados por curvas editáveis.',
    category: 'Diagramas',
    preset: 'slide-16-9',
    recommendedFor: 'estudante',
    pages: [
      {
        id: uid('pg'),
        name: 'Mapa Mental',
        width: 1280,
        height: 720,
        backgroundColor: '#F8FAFC',
        elements: [
          txt({ name: 'Título', text: 'Mapa Mental — Biologia Celular', x: 40, y: 30, width: 520, height: 40, fontFamily: DISPLAY, fontSize: 24, fontWeight: 800, color: '#0F172A' }),
          conn({ name: 'Lig 1', x: 290, y: 165, width: 230, height: 170, style: 'curved', direction: 'tl-br', stroke: '#0E4D8B', strokeWidth: 3 }),
          conn({ name: 'Lig 2', x: 290, y: 380, width: 230, height: 170, style: 'curved', direction: 'bl-tr', stroke: '#0D9488', strokeWidth: 3 }),
          conn({ name: 'Lig 3', x: 760, y: 165, width: 220, height: 170, style: 'curved', direction: 'bl-tr', stroke: '#D97706', strokeWidth: 3 }),
          conn({ name: 'Lig 4', x: 760, y: 380, width: 220, height: 170, style: 'curved', direction: 'tl-br', stroke: '#7C3AED', strokeWidth: 3 }),
          conn({ name: 'Lig 5', x: 640, y: 146, width: 32, height: 144, style: 'straight', direction: 'bt', stroke: '#BE123C', strokeWidth: 3 }),

          shp({ name: 'Centro', x: 495, y: 285, width: 290, height: 150, shape: 'rounded-rect', cornerRadius: 28, fill: '#0E4D8B', shadow: true }),
          txt({ name: 'Tema Central', text: 'A Célula\nUnidade da Vida', x: 515, y: 326, width: 250, height: 74, fontFamily: DISPLAY, fontSize: 26, fontWeight: 800, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.2 }),

          shp({ name: 'Ramo 1', x: 96, y: 112, width: 240, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#FFFFFF', stroke: '#0E4D8B', strokeWidth: 2 }),
          txt({ name: 'T1', text: 'Membrana Plasmática\n• Bicamada lipídica\n• Transporte activo', x: 114, y: 128, width: 204, height: 80, fontFamily: SANS, fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }),

          shp({ name: 'Ramo 2', x: 96, y: 498, width: 240, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#FFFFFF', stroke: '#0D9488', strokeWidth: 2 }),
          txt({ name: 'T2', text: 'Citoplasma e Organelos\n• Mitocôndrias (ATP)\n• Ribossomas', x: 114, y: 514, width: 204, height: 80, fontFamily: SANS, fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }),

          shp({ name: 'Ramo 3', x: 944, y: 112, width: 240, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#FFFFFF', stroke: '#D97706', strokeWidth: 2 }),
          txt({ name: 'T3', text: 'Núcleo Celular\n• ADN e cromossomas\n• Síntese de ARN', x: 962, y: 128, width: 204, height: 80, fontFamily: SANS, fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }),

          shp({ name: 'Ramo 4', x: 944, y: 498, width: 240, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 2 }),
          txt({ name: 'T4', text: 'Divisão Celular\n• Mitose (crescimento)\n• Meiose (gâmetas)', x: 962, y: 514, width: 204, height: 80, fontFamily: SANS, fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }),

          shp({ name: 'Ramo 5', x: 520, y: 56, width: 240, height: 90, shape: 'rounded-rect', cornerRadius: 16, fill: '#FFFFFF', stroke: '#BE123C', strokeWidth: 2 }),
          txt({ name: 'T5', text: 'Tipos Celulares\nProcariótica vs. Eucariótica', x: 538, y: 74, width: 204, height: 54, fontFamily: SANS, fontSize: 13, fontWeight: 600, color: '#0F172A', textAlign: 'center', lineHeight: 1.5 }),
        ],
      },
    ],
  },

  // 6. Resumo visual (A4 Portrait)
  {
    id: 'tpl-resumo-visual',
    title: 'Resumo Visual',
    description: 'Folha de revisão A4 com blocos de conceitos-chave, fórmulas e tabela comparativa.',
    category: 'Estudo',
    preset: 'a4-portrait',
    recommendedFor: 'estudante',
    pages: [
      {
        id: uid('pg'),
        name: 'Resumo A4',
        width: 794,
        height: 1123,
        backgroundColor: '#FFFFFF',
        elements: [
          shp({ name: 'Barra', x: 40, y: 40, width: 714, height: 96, shape: 'rounded-rect', cornerRadius: 14, fill: '#0E4D8B' }),
          txt({ name: 'Disciplina', text: 'RESUMO DE REVISÃO · CÁLCULO I', x: 64, y: 56, width: 500, height: 22, fontFamily: MONO, fontSize: 11, fontWeight: 600, color: '#FBBF24' }),
          txt({ name: 'Título', text: 'Derivadas e Regras de Derivação', x: 64, y: 80, width: 620, height: 42, fontFamily: DISPLAY, fontSize: 26, fontWeight: 800, color: '#FFFFFF' }),
          shp({ name: 'Bloco Definição', x: 40, y: 162, width: 714, height: 140, shape: 'rounded-rect', cornerRadius: 12, fill: '#EFF6FC', stroke: '#B9D7F0', strokeWidth: 1.5 }),
          txt({ name: 'Def H', text: 'Definição Formal', x: 64, y: 180, width: 300, height: 26, fontFamily: DISPLAY, fontSize: 16, fontWeight: 700, color: '#0E4D8B' }),
          txt({ name: 'Fórmula', text: "f'(x) = lim (h→0) [ f(x + h) - f(x) ] / h", x: 64, y: 218, width: 660, height: 34, fontFamily: MONO, fontSize: 18, fontWeight: 600, color: '#0A2542' }),
          txt({ name: 'Interpretação', text: 'Representa a taxa de variação instantânea de f(x) e o declive da recta tangente no ponto x.', x: 64, y: 258, width: 660, height: 28, fontFamily: SANS, fontSize: 13, color: '#334155' }),
          txt({ name: 'H Regras', text: 'Tabela Rápida de Regras Essenciais', x: 40, y: 332, width: 500, height: 30, fontFamily: DISPLAY, fontSize: 18, fontWeight: 700, color: '#0F172A' }),
          tbl({
            name: 'Tabela Regras',
            x: 40,
            y: 372,
            width: 714,
            height: 300,
            rows: [
              ['Regra', 'Função f(x)', "Derivada f'(x)", 'Exemplo'],
              ['Constante', 'c', '0', "d/dx(7) = 0"],
              ['Potência', 'xⁿ', 'n · xⁿ⁻¹', "d/dx(x³) = 3x²"],
              ['Soma', 'u + v', "u' + v'", 'Linearidade'],
              ['Produto', 'u · v', "u'v + uv'", 'Regra de Leibniz'],
              ['Quociente', 'u / v', "(u'v - uv') / v²", 'v ≠ 0'],
              ['Cadeia', 'f(g(x))', "f'(g(x)) · g'(x)", 'Função composta'],
            ],
            fontSize: 13,
          }),
          shp({ name: 'Box Erros', x: 40, y: 704, width: 344, height: 200, shape: 'rounded-rect', cornerRadius: 12, fill: '#FEF3C7', stroke: '#F59E0B', strokeWidth: 1 }),
          txt({ name: 'H Erros', text: 'Erros Frequentes', x: 62, y: 724, width: 300, height: 26, fontFamily: DISPLAY, fontSize: 16, fontWeight: 700, color: '#92400E' }),
          txt({ name: 'Erros Txt', text: '• Esquecer a regra da cadeia em funções compostas.\n• Derivar o produto como u\' · v\'.\n• Ignorar o domínio da função original.', x: 62, y: 760, width: 300, height: 120, fontFamily: SANS, fontSize: 13, color: '#78350F', lineHeight: 1.65 }),
          shp({ name: 'Box Ex', x: 410, y: 704, width: 344, height: 200, shape: 'rounded-rect', cornerRadius: 12, fill: '#F8FAFC', stroke: '#CBD5E1', strokeWidth: 1 }),
          txt({ name: 'H Ex', text: 'Exercício Resolvido', x: 432, y: 724, width: 300, height: 26, fontFamily: DISPLAY, fontSize: 16, fontWeight: 700, color: '#0E4D8B' }),
          txt({ name: 'Ex Txt', text: 'Derive g(x) = (2x + 3)⁴:\n\ng\'(x) = 4(2x + 3)³ · 2\ng\'(x) = 8(2x + 3)³', x: 432, y: 760, width: 300, height: 120, fontFamily: MONO, fontSize: 13, color: '#1E293B', lineHeight: 1.65 }),
          txt({ name: 'Rodapé', text: 'EXAVO · Material de Estudo Editável  ·  Página 1 de 1', x: 40, y: 1054, width: 714, height: 26, fontFamily: MONO, fontSize: 11, color: '#64748B', textAlign: 'center' }),
        ],
      },
    ],
  },

  // 7. Ficha de exercícios (A4 Portrait)
  {
    id: 'tpl-ficha-exercicios',
    title: 'Ficha de Exercícios',
    description: 'Folha didáctica pronta para impressão A4 com cabeçalho de identificação e questões.',
    category: 'Estudo',
    preset: 'a4-portrait',
    recommendedFor: 'professor',
    pages: [
      {
        id: uid('pg'),
        name: 'Ficha A4',
        width: 794,
        height: 1123,
        backgroundColor: '#FFFFFF',
        elements: [
          shp({ name: 'Moldura Cabeçalho', x: 40, y: 40, width: 714, height: 128, shape: 'rounded-rect', cornerRadius: 10, fill: '#F8FAFC', stroke: '#0E4D8B', strokeWidth: 2, lockedByTeacher: true }),
          txt({ name: 'Escola', text: 'FICHA PRÁTICA N.º 03 · FÍSICA GERAL I', x: 64, y: 58, width: 460, height: 24, fontFamily: DISPLAY, fontSize: 17, fontWeight: 800, color: '#0E4D8B' }),
          txt({ name: 'Campos Aluno', text: 'Nome: ____________________________________   Turma: ________\nData: ____ / ____ / 2026   Duração: 60 min   Classificação: _____ / 20', x: 64, y: 94, width: 660, height: 58, fontFamily: SANS, fontSize: 13, color: '#334155', lineHeight: 1.9 }),
          txt({ name: 'Instrução', text: 'Instruções: Leia atentamente cada enunciado. Apresente todos os cálculos intermédios e unidades no Sistema Internacional (SI).', x: 40, y: 190, width: 714, height: 34, fontFamily: SANS, fontSize: 13, fontStyle: 'italic', color: '#475569' }),
          txt({ name: 'Q1', text: '1. Um automóvel parte do repouso com aceleração constante de 2,5 m/s². Determine a velocidade atingida após 8 segundos e a distância percorrida. (5 valores)', x: 40, y: 248, width: 714, height: 64, fontFamily: SANS, fontSize: 15, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }),
          shp({ name: 'Linha R1', x: 40, y: 328, width: 714, height: 130, shape: 'rounded-rect', cornerRadius: 8, fill: '#FFFFFF', stroke: '#CBD5E1', strokeWidth: 1, dashed: true }),
          txt({ name: 'Q2', text: '2. Calcule a força resultante necessária para imprimir uma aceleração de 4 m/s² a um corpo de massa 12 kg. (5 valores)', x: 40, y: 486, width: 714, height: 54, fontFamily: SANS, fontSize: 15, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }),
          shp({ name: 'Linha R2', x: 40, y: 552, width: 714, height: 130, shape: 'rounded-rect', cornerRadius: 8, fill: '#FFFFFF', stroke: '#CBD5E1', strokeWidth: 1, dashed: true }),
          txt({ name: 'Q3', text: '3. Preencha a tabela de conversão de unidades abaixo: (10 valores)', x: 40, y: 712, width: 714, height: 36, fontFamily: SANS, fontSize: 15, fontWeight: 600, color: '#0F172A' }),
          tbl({
            name: 'Tabela Exercício',
            x: 40,
            y: 758,
            width: 714,
            height: 220,
            rows: [
              ['Grandeza', 'Valor Original', 'Unidade SI', 'Resultado'],
              ['Velocidade', '72 km/h', 'm/s', ''],
              ['Massa', '2500 g', 'kg', ''],
              ['Tempo', '1,5 h', 's', ''],
              ['Comprimento', '3,2 km', 'm', ''],
            ],
            fontSize: 14,
          }),
          txt({ name: 'Bom Trabalho', text: 'Bom trabalho! · Docente responsável: Prof. Manuel Kiala', x: 40, y: 1054, width: 714, height: 28, fontFamily: SANS, fontSize: 12, color: '#64748B', textAlign: 'center' }),
        ],
      },
    ],
  },

  // 8. Horário escolar (A4 Landscape)
  {
    id: 'tpl-horario-escolar',
    title: 'Horário Escolar Semanal',
    description: 'Tabela semanal editável de Segunda a Sexta em formato A4 horizontal.',
    category: 'Horários',
    preset: 'a4-landscape',
    recommendedFor: 'ambos',
    pages: [
      {
        id: uid('pg'),
        name: 'Horário A4',
        width: 1123,
        height: 794,
        backgroundColor: '#F8FAFC',
        elements: [
          shp({ name: 'Header', x: 0, y: 0, width: 1123, height: 112, fill: '#0E4D8B' }),
          ico({ name: 'Ícone Cal', iconId: 'calendar', x: 48, y: 32, width: 44, height: 44, color: '#FBBF24' }),
          txt({ name: 'Título', text: 'Horário Académico Semanal', x: 108, y: 26, width: 640, height: 40, fontFamily: DISPLAY, fontSize: 30, fontWeight: 800, color: '#FFFFFF' }),
          txt({ name: 'Sub', text: '2.º Semestre · 2026  |  Engenharia Informática — Turma A  |  Sala B-204', x: 108, y: 68, width: 740, height: 24, fontFamily: SANS, fontSize: 14, color: '#DCEBF8' }),
          tbl({
            name: 'Grelha Horário',
            x: 48,
            y: 144,
            width: 1027,
            height: 510,
            rows: [
              ['Horário', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
              ['08:00 - 09:30', 'Cálculo I', 'Algoritmos', 'Física I', 'Cálculo I', 'Inglês Técnico'],
              ['09:45 - 11:15', 'Álgebra Linear', 'Algoritmos (Lab)', 'Física I (Lab)', 'Bases de Dados', 'Ética Digital'],
              ['11:30 - 13:00', 'Programação I', 'Estudo Guiado', 'Álgebra Linear', 'Bases de Dados', 'Seminário'],
              ['13:00 - 14:30', 'Pausa / Almoço', 'Pausa / Almoço', 'Pausa / Almoço', 'Pausa / Almoço', 'Pausa / Almoço'],
              ['14:30 - 16:00', 'Monitoria', 'Projecto Integrado', 'Biblioteca', 'Revisão Provas', 'Simulado'],
            ],
            fontSize: 14,
            headerBg: '#0A2542',
            stripeBg: '#EFF6FC',
          }),
          txt({ name: 'Notas', text: 'Notas importantes: Trazer calculadora científica às quartas-feiras. Entregas de projecto até sexta às 18h00.', x: 48, y: 688, width: 1027, height: 34, fontFamily: SANS, fontSize: 13, color: '#475569' }),
        ],
      },
    ],
  },

  // 9. Certificado (A4 Landscape)
  {
    id: 'tpl-certificado',
    title: 'Certificado Académico',
    description: 'Diploma formal com moldura dupla, selo institucional e campos de assinatura.',
    category: 'Certificados',
    preset: 'certificate',
    recommendedFor: 'professor',
    pages: [
      {
        id: uid('pg'),
        name: 'Certificado',
        width: 1123,
        height: 794,
        backgroundColor: '#FFFDF7',
        elements: [
          shp({ name: 'Moldura Ext', x: 28, y: 28, width: 1067, height: 738, fill: 'transparent', stroke: '#0E4D8B', strokeWidth: 6, lockedByTeacher: true }),
          shp({ name: 'Moldura Int', x: 44, y: 44, width: 1035, height: 706, fill: 'transparent', stroke: '#D97706', strokeWidth: 2, lockedByTeacher: true }),
          ico({ name: 'Selo', iconId: 'award', x: 525, y: 88, width: 72, height: 72, color: '#B45309' }),
          txt({ name: 'Inst', text: 'INSTITUIÇÃO DE ENSINO SUPERIOR · CERTIFICAÇÃO OFICIAL', x: 180, y: 174, width: 763, height: 24, fontFamily: MONO, fontSize: 12, fontWeight: 600, color: '#0E4D8B', textAlign: 'center', letterSpacing: 1.8 }),
          txt({ name: 'Cert', text: 'CERTIFICADO DE PARTICIPAÇÃO', x: 160, y: 222, width: 803, height: 60, fontFamily: SERIF, fontSize: 40, fontWeight: 700, color: '#0A2542', textAlign: 'center' }),
          txt({ name: 'Intro', text: 'Certifica-se que', x: 200, y: 312, width: 723, height: 28, fontFamily: SANS, fontSize: 18, color: '#475569', textAlign: 'center' }),
          txt({ name: 'Nome', text: 'Nádia Maria Fernandes', x: 180, y: 356, width: 763, height: 64, fontFamily: SERIF, fontSize: 44, fontWeight: 700, fontStyle: 'italic', color: '#0E4D8B', textAlign: 'center' }),
          shp({ name: 'Linha Nome', x: 310, y: 428, width: 503, height: 2, fill: '#D97706' }),
          txt({ name: 'Texto', text: 'concluiu com êxito o Seminário de Metodologia de Investigação Científica, realizado em Luanda com carga horária total de 24 horas lectivas.', x: 180, y: 454, width: 763, height: 76, fontFamily: SANS, fontSize: 18, color: '#334155', textAlign: 'center', lineHeight: 1.6 }),
          shp({ name: 'Ass1', x: 200, y: 618, width: 260, height: 2, fill: '#0F172A' }),
          txt({ name: 'Ass1 Txt', text: 'Coordenação Académica', x: 200, y: 632, width: 260, height: 28, fontFamily: SANS, fontSize: 14, fontWeight: 600, color: '#0F172A', textAlign: 'center' }),
          shp({ name: 'Ass2', x: 663, y: 618, width: 260, height: 2, fill: '#0F172A' }),
          txt({ name: 'Ass2 Txt', text: 'Direcção Geral', x: 663, y: 632, width: 260, height: 28, fontFamily: SANS, fontSize: 14, fontWeight: 600, color: '#0F172A', textAlign: 'center' }),
          txt({ name: 'Código', text: 'Luanda, 2026  ·  Código de verificação: EXV-2026-0419', x: 300, y: 694, width: 523, height: 22, fontFamily: MONO, fontSize: 11, color: '#64748B', textAlign: 'center' }),
        ],
      },
    ],
  },

  // 10. Trabalho de investigação (2 páginas A4)
  {
    id: 'tpl-investigacao',
    title: 'Trabalho de Investigação',
    description: '2 páginas A4 com capa científica e esquema de estrutura metodológica.',
    category: 'Ciência',
    preset: 'a4-portrait',
    recommendedFor: 'ambos',
    pages: [
      {
        id: uid('pg'),
        name: '1. Capa',
        width: 794,
        height: 1123,
        backgroundColor: '#FFFFFF',
        elements: [
          shp({ name: 'Bloco Topo', x: 0, y: 0, width: 794, height: 280, fill: '#0A2542' }),
          txt({ name: 'Tipo', text: 'PROJECTO DE INVESTIGAÇÃO CIENTÍFICA', x: 64, y: 64, width: 666, height: 28, fontFamily: MONO, fontSize: 12, fontWeight: 600, color: '#FBBF24' }),
          txt({ name: 'Título', text: 'Sustentabilidade Urbana e Gestão de Resíduos Sólidos', x: 64, y: 112, width: 666, height: 116, fontFamily: DISPLAY, fontSize: 34, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2 }),
          imgEl({ name: 'Imagem Capa', src: ASSETS.coverLaw, x: 64, y: 332, width: 666, height: 340, borderRadius: 16, alt: 'Capa académica de investigação' }),
          txt({ name: 'Ficha', text: 'Investigador(a): António Neto\nOrientador(a): Prof. Dra. Carla Menezes\nÁrea Científica: Ciências Sociais e Ambiente\nInstituição: Universidade Pública · Luanda, 2026', x: 64, y: 740, width: 666, height: 150, fontFamily: SANS, fontSize: 16, color: '#1E293B', lineHeight: 1.9 }),
        ],
      },
      {
        id: uid('pg'),
        name: '2. Metodologia',
        width: 794,
        height: 1123,
        backgroundColor: '#FFFFFF',
        elements: [
          txt({ name: 'H', text: 'Desenho Metodológico', x: 56, y: 56, width: 682, height: 42, fontFamily: DISPLAY, fontSize: 28, fontWeight: 800, color: '#0E4D8B' }),
          shp({ name: 'Linha', x: 56, y: 108, width: 682, height: 2, fill: '#E2E8F0' }),
          shp({ name: 'B1', x: 56, y: 154, width: 200, height: 84, shape: 'rounded-rect', cornerRadius: 12, fill: '#0E4D8B' }),
          txt({ name: 'T1', text: 'Revisão Bibliográfica', x: 68, y: 180, width: 176, height: 34, fontFamily: SANS, fontSize: 14, fontWeight: 700, color: '#FFFFFF', textAlign: 'center' }),
          conn({ name: 'C1', x: 256, y: 186, width: 42, height: 22, direction: 'lr', stroke: '#0E4D8B' }),
          shp({ name: 'B2', x: 298, y: 154, width: 200, height: 84, shape: 'rounded-rect', cornerRadius: 12, fill: '#1B6FB8' }),
          txt({ name: 'T2', text: 'Recolha de Dados', x: 310, y: 180, width: 176, height: 34, fontFamily: SANS, fontSize: 14, fontWeight: 700, color: '#FFFFFF', textAlign: 'center' }),
          conn({ name: 'C2', x: 498, y: 186, width: 42, height: 22, direction: 'lr', stroke: '#0E4D8B' }),
          shp({ name: 'B3', x: 540, y: 154, width: 198, height: 84, shape: 'rounded-rect', cornerRadius: 12, fill: '#D97706' }),
          txt({ name: 'T3', text: 'Análise & Conclusão', x: 552, y: 180, width: 174, height: 34, fontFamily: SANS, fontSize: 14, fontWeight: 700, color: '#FFFFFF', textAlign: 'center' }),
          tbl({
            name: 'Matriz',
            x: 56,
            y: 288,
            width: 682,
            height: 290,
            rows: [
              ['Objectivo Específico', 'Técnica', 'Instrumento', 'Amostra'],
              ['Mapear pontos críticos', 'Observação directa', 'Ficha de campo', '18 bairros'],
              ['Avaliar percepção local', 'Inquérito', 'Questionário', '240 munícipes'],
              ['Analisar custos', 'Estudo documental', 'Relatórios anuais', '2022–2025'],
            ],
            fontSize: 13,
          }),
          txt({ name: 'Notas', text: 'Hipótese Principal:\nA implementação de ecopontos escolares combinada com educação ambiental contínua reduz em pelo menos 25% o descarte irregular em áreas residenciais.', x: 56, y: 632, width: 682, height: 120, fontFamily: SANS, fontSize: 15, color: '#334155', lineHeight: 1.7 }),
        ],
      },
    ],
  },

  // 11. Diagrama de processos (16:9)
  {
    id: 'tpl-diagrama-processos',
    title: 'Diagrama de Processos',
    description: 'Fluxograma de 5 etapas com formas de decisão e setas conectoras alinhadas.',
    category: 'Diagramas',
    preset: 'slide-16-9',
    recommendedFor: 'ambos',
    pages: [
      {
        id: uid('pg'),
        name: 'Fluxograma',
        width: 1280,
        height: 720,
        backgroundColor: '#FFFFFF',
        elements: [
          txt({ name: 'Título', text: 'Diagrama de Processo — Ciclo de Publicação Académica', x: 60, y: 44, width: 920, height: 44, fontFamily: DISPLAY, fontSize: 30, fontWeight: 800, color: '#0F172A' }),
          txt({ name: 'Sub', text: 'Clique em qualquer bloco ou seta para editar o fluxo', x: 60, y: 92, width: 520, height: 24, fontFamily: SANS, fontSize: 15, color: '#64748B' }),
          shp({ name: 'E1', x: 72, y: 260, width: 190, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#0E4D8B', shadow: true }),
          txt({ name: 'T1', text: '1. Redacção\ndo Manuscrito', x: 84, y: 288, width: 166, height: 56, fontFamily: SANS, fontSize: 16, fontWeight: 700, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.35 }),
          conn({ name: 'A1', x: 262, y: 304, width: 56, height: 22, direction: 'lr', stroke: '#0E4D8B' }),

          shp({ name: 'E2', x: 318, y: 260, width: 190, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#1B6FB8', shadow: true }),
          txt({ name: 'T2', text: '2. Submissão\nna Plataforma', x: 330, y: 288, width: 166, height: 56, fontFamily: SANS, fontSize: 16, fontWeight: 700, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.35 }),
          conn({ name: 'A2', x: 508, y: 304, width: 56, height: 22, direction: 'lr', stroke: '#0E4D8B' }),

          shp({ name: 'E3', x: 564, y: 230, width: 180, height: 170, shape: 'diamond', fill: '#FEF3C7', stroke: '#D97706', strokeWidth: 3 }),
          txt({ name: 'T3', text: '3. Aprovado\nna Revisão?', x: 590, y: 286, width: 128, height: 56, fontFamily: SANS, fontSize: 14, fontWeight: 700, color: '#92400E', textAlign: 'center', lineHeight: 1.3 }),
          conn({ name: 'A3', x: 744, y: 304, width: 66, height: 22, direction: 'lr', stroke: '#059669' }),
          txt({ name: 'Sim', text: 'Sim', x: 752, y: 276, width: 48, height: 24, fontFamily: MONO, fontSize: 12, fontWeight: 700, color: '#059669', textAlign: 'center' }),

          shp({ name: 'E4', x: 810, y: 260, width: 186, height: 110, shape: 'rounded-rect', cornerRadius: 16, fill: '#059669', shadow: true }),
          txt({ name: 'T4', text: '4. Publicação\nna Biblioteca', x: 822, y: 288, width: 162, height: 56, fontFamily: SANS, fontSize: 16, fontWeight: 700, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.35 }),
          conn({ name: 'A4', x: 996, y: 304, width: 52, height: 22, direction: 'lr', stroke: '#059669' }),

          shp({ name: 'E5', x: 1048, y: 260, width: 164, height: 110, shape: 'rounded-rect', cornerRadius: 55, fill: '#0A2542', shadow: true }),
          txt({ name: 'T5', text: '5. Acesso\nEstudantil', x: 1060, y: 288, width: 140, height: 56, fontFamily: SANS, fontSize: 16, fontWeight: 700, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.35 }),

          conn({ name: 'ANao', x: 642, y: 400, width: 24, height: 96, direction: 'tb', stroke: '#DC2626', dashed: true }),
          txt({ name: 'Nao', text: 'Não', x: 672, y: 432, width: 48, height: 24, fontFamily: MONO, fontSize: 12, fontWeight: 700, color: '#DC2626' }),
          shp({ name: 'ERev', x: 544, y: 496, width: 220, height: 84, shape: 'rounded-rect', cornerRadius: 12, fill: '#FEF2F2', stroke: '#DC2626', strokeWidth: 2 }),
          txt({ name: 'TRev', text: 'Correcções e Reenvio', x: 560, y: 522, width: 188, height: 32, fontFamily: SANS, fontSize: 14, fontWeight: 700, color: '#991B1B', textAlign: 'center' }),
          conn({ name: 'Ret', x: 412, y: 370, width: 132, height: 168, style: 'elbow', direction: 'rl', stroke: '#DC2626', dashed: true }),
        ],
      },
    ],
  },

  // 12. Apresentação de TCC (16:9, 3 páginas)
  {
    id: 'tpl-tcc',
    title: 'Apresentação de TCC',
    description: 'Deck completo de 3 slides para defesa de Trabalho de Conclusão de Curso / Monografia.',
    category: 'Apresentações',
    preset: 'slide-16-9',
    recommendedFor: 'estudante',
    pages: [
      {
        id: uid('pg'),
        name: '1. Capa TCC',
        width: 1280,
        height: 720,
        backgroundColor: '#0A2542',
        elements: [
          shp({ name: 'Faixa Dourada', x: 0, y: 0, width: 1280, height: 10, fill: '#D97706' }),
          txt({ name: 'Tag TCC', text: 'DEFESA DE TRABALHO DE CONCLUSÃO DE CURSO · 2026', x: 96, y: 124, width: 920, height: 28, fontFamily: MONO, fontSize: 13, fontWeight: 600, color: '#FBBF24', letterSpacing: 1.5 }),
          txt({ name: 'Título TCC', text: 'Sistema Digital de Apoio ao Estudo Universitário em Angola', x: 96, y: 176, width: 940, height: 170, fontFamily: DISPLAY, fontSize: 52, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.12 }),
          txt({ name: 'Sub TCC', text: 'Candidato(a): Nádia Fernandes  ·  Orientador: Prof. Dr. António Mateus\nFaculdade de Engenharia · Licenciatura em Engenharia Informática', x: 96, y: 396, width: 820, height: 74, fontFamily: SANS, fontSize: 20, color: '#CBD5E1', lineHeight: 1.55 }),
          shp({ name: 'Barra Info', x: 96, y: 546, width: 1088, height: 2, fill: '#334155' }),
          txt({ name: 'Rodapé TCC', text: 'Luanda, Julho de 2026  ·  Júri de Avaliação Pública', x: 96, y: 574, width: 640, height: 28, fontFamily: MONO, fontSize: 13, color: '#94A3B8' }),
        ],
      },
      {
        id: uid('pg'),
        name: '2. Problema & Objectivos',
        width: 1280,
        height: 720,
        backgroundColor: '#FFFFFF',
        elements: [
          shp({ name: 'Lateral', x: 0, y: 0, width: 14, height: 720, fill: '#0E4D8B' }),
          txt({ name: 'Sec', text: 'CAPÍTULO 01', x: 72, y: 52, width: 320, height: 24, fontFamily: MONO, fontSize: 12, fontWeight: 600, color: '#B45309' }),
          txt({ name: 'Tit', text: 'Problema de Investigação e Objectivos', x: 72, y: 80, width: 960, height: 48, fontFamily: DISPLAY, fontSize: 34, fontWeight: 800, color: '#0F172A' }),
          shp({ name: 'Box Prob', x: 72, y: 170, width: 540, height: 430, shape: 'rounded-rect', cornerRadius: 16, fill: '#EFF6FC', stroke: '#B9D7F0', strokeWidth: 1.5 }),
          txt({ name: 'H Prob', text: 'Problema Identificado', x: 104, y: 202, width: 460, height: 34, fontFamily: DISPLAY, fontSize: 22, fontWeight: 700, color: '#0E4D8B' }),
          txt({ name: 'T Prob', text: 'Estudantes pré-universitários e universitários enfrentam dispersão de provas anteriores, sebentas e recursos de revisão.\n\nPergunta de partida:\nComo centralizar materiais e ferramentas visuais de estudo numa plataforma acessível em dispositivos móveis e computadores?', x: 104, y: 256, width: 476, height: 300, fontFamily: SANS, fontSize: 18, color: '#1E293B', lineHeight: 1.6 }),
          shp({ name: 'Box Obj', x: 652, y: 170, width: 556, height: 430, shape: 'rounded-rect', cornerRadius: 16, fill: '#F8FAFC', stroke: '#E2E8F0', strokeWidth: 1.5 }),
          txt({ name: 'H Obj', text: 'Objectivos Específicos', x: 684, y: 202, width: 480, height: 34, fontFamily: DISPLAY, fontSize: 22, fontWeight: 700, color: '#0A2542' }),
          txt({ name: 'T Obj', text: '1. Diagnosticar as necessidades de estudo junto de 150 estudantes.\n\n2. Conceber uma biblioteca académica hierárquica e pesquisável.\n\n3. Integrar um editor visual para resumos, capas e apresentações.\n\n4. Validar a usabilidade através de testes práticos.', x: 684, y: 256, width: 492, height: 300, fontFamily: SANS, fontSize: 18, color: '#334155', lineHeight: 1.55 }),
        ],
      },
      {
        id: uid('pg'),
        name: '3. Resultados & Defesa',
        width: 1280,
        height: 720,
        backgroundColor: '#F8FAFC',
        elements: [
          txt({ name: 'Sec', text: 'CAPÍTULO 04 · AVALIAÇÃO', x: 72, y: 52, width: 400, height: 24, fontFamily: MONO, fontSize: 12, fontWeight: 600, color: '#0E4D8B' }),
          txt({ name: 'Tit', text: 'Desempenho nos Testes de Usabilidade', x: 72, y: 80, width: 920, height: 48, fontFamily: DISPLAY, fontSize: 34, fontWeight: 800, color: '#0F172A' }),
          cht({
            name: 'Gráfico TCC',
            x: 72,
            y: 164,
            width: 720,
            height: 460,
            chartKind: 'line',
            title: 'Taxa de conclusão de tarefas sem ajuda (%)',
            data: [
              { id: uid('d'), label: 'Iter. 1', value: 64, color: '#0E4D8B' },
              { id: uid('d'), label: 'Iter. 2', value: 78, color: '#0E4D8B' },
              { id: uid('d'), label: 'Iter. 3', value: 89, color: '#0E4D8B' },
              { id: uid('d'), label: 'Final', value: 96, color: '#059669' },
            ],
          }),
          shp({ name: 'Card', x: 830, y: 164, width: 378, height: 460, shape: 'rounded-rect', cornerRadius: 16, fill: '#0A2542' }),
          txt({ name: 'Nota H', text: 'Conclusão Geral', x: 862, y: 204, width: 314, height: 34, fontFamily: DISPLAY, fontSize: 22, fontWeight: 700, color: '#FBBF24' }),
          txt({ name: 'Nota T', text: 'O protótipo alcançou elevada aceitação entre estudantes e docentes, demonstrando que uma interface visual intuitiva reduz a curva de aprendizagem em ferramentas académicas.\n\nAberto a questões do júri.', x: 862, y: 264, width: 314, height: 290, fontFamily: SANS, fontSize: 17, color: '#E2E8F0', lineHeight: 1.6 }),
        ],
      },
    ],
  },
];

function cloneElementsWithNewIds(elements: EditorElement[]): EditorElement[] {
  return elements.map((el) => ({
    ...el,
    id: uid(el.type.slice(0, 3)),
  })) as EditorElement[];
}

export function cloneTemplateToProject(
  template: EditorTemplate,
  ownerRole: EditorRole = 'estudante',
  subjectTag = 'Geral'
): EditorProject {
  const now = new Date().toISOString();
  const pages: EditorPage[] = template.pages.map((p) => ({
    ...p,
    id: uid('pg'),
    elements: cloneElementsWithNewIds(p.elements),
  }));
  return {
    id: uid('prj'),
    title: template.title,
    category: template.category,
    subjectTag,
    ownerRole,
    preset: template.preset,
    pages,
    activePageId: pages[0].id,
    createdAt: now,
    updatedAt: now,
  };
}

export function createBlankProject(
  title = 'Novo Material Académico',
  preset: EditorProject['preset'] = 'a4-portrait',
  width = 794,
  height = 1123,
  ownerRole: EditorRole = 'estudante'
): EditorProject {
  const now = new Date().toISOString();
  const pageId = uid('pg');
  return {
    id: uid('prj'),
    title,
    category: 'Estudo',
    subjectTag: 'Geral',
    ownerRole,
    preset,
    activePageId: pageId,
    createdAt: now,
    updatedAt: now,
    pages: [
      {
        id: pageId,
        name: 'Página 1',
        width,
        height,
        backgroundColor: '#FFFFFF',
        elements: [],
      },
    ],
  };
}
