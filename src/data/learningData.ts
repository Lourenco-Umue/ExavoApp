import { MobileScreenId } from './types';

export interface LearningLesson {
  id: string;
  title: string;
  duration: string;
  type: 'Vídeo' | 'Leitura' | 'Exercício';
  completed: boolean;
  summary: string;
  keyPoints: string[];
}

export interface LearningModule {
  id: string;
  title: string;
  lessons: LearningLesson[];
}

export interface LearningCourse {
  id: string;
  title: string;
  track: 'pre-universitario' | 'universitario' | 'ambos';
  subject: string;
  level: string;
  durationTotal: string;
  progress: number;
  accentColor: string;
  instructor: string;
  description: string;
  modules: LearningModule[];
}

export interface FlashcardItem {
  id: string;
  subject: string;
  front: string;
  back: string;
  hint: string;
}

export interface StudyPlanTask {
  id: string;
  day: string;
  time: string;
  title: string;
  subject: string;
  track: 'pre-universitario' | 'universitario';
  duration: string;
  done: boolean;
  targetScreen: MobileScreenId;
}

export interface RequiredExamSubject {
  id: string;
  universityAcronym: string;
  course: string;
  subjects: string[];
  examWindow: string;
  notes: string;
}

export const LEARNING_COURSES: LearningCourse[] = [
  {
    id: 'lc-mat-adm',
    title: 'Preparação Intensiva de Matemática para Admissão',
    track: 'pre-universitario',
    subject: 'Matemática',
    level: 'Pré-Universitário',
    durationTotal: '14h 20m',
    progress: 62,
    accentColor: '#0E4D8B',
    instructor: 'Prof. Domingos Mateus (Demo)',
    description:
      'Revisão completa de funções, logaritmos, trigonometria, sucessões e limites com foco nas provas de acesso angolanas.',
    modules: [
      {
        id: 'mod-1',
        title: 'Módulo 1 · Álgebra e Funções Reais',
        lessons: [
          {
            id: 'l-1',
            title: 'Domínio, contradomínio e paridade de funções',
            duration: '18 min',
            type: 'Vídeo',
            completed: true,
            summary:
              'Como identificar restrições em frações algébricas, raízes de índice par e expressões logarítmicas em exames de admissão.',
            keyPoints: [
              'Denominador sempre diferente de zero.',
              'Radicando de índice par maior ou igual a zero.',
              'Argumento do logaritmo estritamente positivo.',
            ],
          },
          {
            id: 'l-2',
            title: 'Equações exponenciais e logarítmicas',
            duration: '22 min',
            type: 'Vídeo',
            completed: true,
            summary:
              'Estratégias de mudança de variável e propriedades fundamentais dos logaritmos para resolver questões em menos de 4 minutos.',
            keyPoints: [
              'log(a·b) = log(a) + log(b).',
              'Validar sempre as raízes no domínio original.',
            ],
          },
          {
            id: 'l-3',
            title: 'Lista guiada de 8 exercícios de admissão',
            duration: '25 min',
            type: 'Exercício',
            completed: false,
            summary:
              'Conjunto progressivo inspirado nos últimos exames de acesso de instituições públicas e privadas.',
            keyPoints: [
              'Inclui resolução comentada no final de cada exercício.',
            ],
          },
        ],
      },
      {
        id: 'mod-2',
        title: 'Módulo 2 · Limites e Continuidade',
        lessons: [
          {
            id: 'l-4',
            title: 'Indeterminações 0/0 e ∞/∞ passo a passo',
            duration: '20 min',
            type: 'Vídeo',
            completed: false,
            summary:
              'Fatorização, conjugado e colocação em evidência da maior potência para simplificar limites clássicos.',
            keyPoints: [
              'Evitar aplicar regras avançadas quando a fatorização direta resolve mais rápido.',
            ],
          },
          {
            id: 'l-5',
            title: 'Resumo de apoio em PDF: Limites Notáveis',
            duration: '10 min',
            type: 'Leitura',
            completed: false,
            summary: 'Folha de consulta rápida para memorização antes da prova.',
            keyPoints: ['lim (x→0) sin(x)/x = 1', 'lim (x→∞) (1 + 1/x)^x = e'],
          },
        ],
      },
    ],
  },
  {
    id: 'lc-calc1',
    title: 'Cálculo Diferencial e Integral I — Aulas Complementares',
    track: 'universitario',
    subject: 'Cálculo I',
    level: '1.º Ano Universitário',
    durationTotal: '18h 40m',
    progress: 38,
    accentColor: '#1E40AF',
    instructor: 'Prof.ª Helena Kiala (Demo)',
    description:
      'Reforço universitário para Engenharia e Economia: derivação implícita, teorema do valor médio, primitivas e integrais definidos.',
    modules: [
      {
        id: 'mod-c1',
        title: 'Módulo 1 · Derivadas e Otimização',
        lessons: [
          {
            id: 'lc-l1',
            title: 'Regra da cadeia e derivação implícita',
            duration: '24 min',
            type: 'Vídeo',
            completed: true,
            summary:
              'Aplicações práticas a funções compostas e curvas definidas implicitamente em provas de frequência.',
            keyPoints: ['Derivar ambos os membros em ordem a x e isolar dy/dx.'],
          },
          {
            id: 'lc-l2',
            title: 'Problemas de máximos e mínimos aplicados',
            duration: '28 min',
            type: 'Exercício',
            completed: false,
            summary:
              'Modelação de custos, áreas e volumes utilizando primeira e segunda derivada.',
            keyPoints: ['Determinar pontos críticos e confirmar sinal de f\'\'(x).'],
          },
        ],
      },
    ],
  },
  {
    id: 'lc-dir-const',
    title: 'Fundamentos da Constituição da República de Angola',
    track: 'ambos',
    subject: 'Direito Constitucional',
    level: 'Base & Licenciatura',
    durationTotal: '9h 15m',
    progress: 80,
    accentColor: '#334155',
    instructor: 'Prof. Dr. Paulo Sebastião (Demo)',
    description:
      'Estudo esquemático dos princípios estruturantes, direitos fundamentais e órgãos de soberania previstos na CRA de 2010.',
    modules: [
      {
        id: 'mod-d1',
        title: 'Módulo 1 · Princípios Estruturantes',
        lessons: [
          {
            id: 'ld-1',
            title: 'Estado Democrático de Direito e Soberania',
            duration: '16 min',
            type: 'Vídeo',
            completed: true,
            summary: 'Análise comparada dos artigos 1.º a 3.º da CRA.',
            keyPoints: ['Primado da Constituição.', 'Separação de poderes e interdependência.'],
          },
        ],
      },
    ],
  },
  {
    id: 'lc-fis-adm',
    title: 'Física Geral: Mecânica para Exames de Acesso',
    track: 'pre-universitario',
    subject: 'Física',
    level: 'Pré-Universitário',
    durationTotal: '11h 10m',
    progress: 25,
    accentColor: '#0F766E',
    instructor: 'Prof. Carlos Ngola (Demo)',
    description:
      'Cinemática, leis de Newton, trabalho, energia e colisões resolvidos com foco em interpretação de enunciados.',
    modules: [
      {
        id: 'mod-f1',
        title: 'Módulo 1 · Cinemática Retilínea',
        lessons: [
          {
            id: 'lf-1',
            title: 'MRU e MRUV sem complicações',
            duration: '19 min',
            type: 'Vídeo',
            completed: true,
            summary: 'Leitura de gráficos espaço-tempo e velocidade-tempo.',
            keyPoints: ['A área sob o gráfico v(t) corresponde ao deslocamento.'],
          },
        ],
      },
    ],
  },
];

export const FLASHCARDS_DATA: FlashcardItem[] = [
  {
    id: 'fc-1',
    subject: 'Cálculo I',
    front: 'Qual é o limite notável lim (x → 0) sin(x) / x ?',
    back: '1 (um), desde que x esteja expresso em radianos.',
    hint: 'Aplica-se diretamente quando há indeterminação 0/0 com seno.',
  },
  {
    id: 'fc-2',
    subject: 'Direito Constitucional',
    front: 'Em que ano foi promulgada a atual Constituição da República de Angola (CRA)?',
    back: '2010 (a 5 de fevereiro de 2010).',
    hint: 'Substituiu a Lei Constitucional de 1992.',
  },
  {
    id: 'fc-3',
    subject: 'Física Geral',
    front: 'Qual é a expressão da Energia Cinética de um corpo de massa m e velocidade v?',
    back: 'Ec = (m · v²) / 2  [unidade no SI: Joule (J)]',
    hint: 'Depende quadraticamente da velocidade.',
  },
  {
    id: 'fc-4',
    subject: 'Contabilidade (PGC)',
    front: 'Qual é a Classe do Plano Geral de Contabilidade de Angola que regista os Meios Monetários?',
    back: 'Classe 4 — Meios Monetários (Caixa, Depósitos bancários, etc.).',
    hint: 'Fica logo depois de Terceiros (Classe 3).',
  },
  {
    id: 'fc-5',
    subject: 'Matemática',
    front: 'Como se calcula a soma dos n primeiros termos de uma Progressão Aritmética?',
    back: 'Sn = ((a₁ + an) · n) / 2',
    hint: 'Média entre o primeiro e o último termo multiplicada pelo número de termos.',
  },
];

export const INITIAL_STUDY_PLAN: StudyPlanTask[] = [
  {
    id: 'sp-1',
    day: 'Segunda',
    time: '08:00',
    title: 'Rever funções e logaritmos (Módulo 1)',
    subject: 'Matemática',
    track: 'pre-universitario',
    duration: '45 min',
    done: true,
    targetScreen: 'learn-hub',
  },
  {
    id: 'sp-2',
    day: 'Terça',
    time: '18:30',
    title: 'Resolver Exame de Admissão UAN 2025',
    subject: 'Matemática',
    track: 'pre-universitario',
    duration: '60 min',
    done: false,
    targetScreen: 'pdf-viewer',
  },
  {
    id: 'sp-3',
    day: 'Quarta',
    time: '17:00',
    title: 'Simulado cronometrado de Física (Mecânica)',
    subject: 'Física',
    track: 'pre-universitario',
    duration: '30 min',
    done: false,
    targetScreen: 'mock-exams',
  },
  {
    id: 'sp-4',
    day: 'Quinta',
    time: '19:00',
    title: 'Flashcards de revisão rápida',
    subject: 'Geral',
    track: 'pre-universitario',
    duration: '20 min',
    done: false,
    targetScreen: 'flashcards',
  },
  {
    id: 'sp-5',
    day: 'Segunda',
    time: '19:00',
    title: 'Derivação implícita — aula complementar',
    subject: 'Cálculo I',
    track: 'universitario',
    duration: '40 min',
    done: true,
    targetScreen: 'learn-hub',
  },
  {
    id: 'sp-6',
    day: 'Quarta',
    time: '18:00',
    title: 'Resolver Prova de Frequência I — Algoritmos',
    subject: 'Algoritmos',
    track: 'universitario',
    duration: '60 min',
    done: false,
    targetScreen: 'library',
  },
  {
    id: 'sp-7',
    day: 'Sexta',
    time: '17:30',
    title: 'Pedir revisão passo a passo ao Assistente',
    subject: 'Cálculo I',
    track: 'universitario',
    duration: '25 min',
    done: false,
    targetScreen: 'tutor',
  },
];

export const REQUIRED_EXAM_SUBJECTS: RequiredExamSubject[] = [
  {
    id: 'req-1',
    universityAcronym: 'UAN',
    course: 'Engenharia Informática / Civil',
    subjects: ['Matemática', 'Física'],
    examWindow: 'Janeiro – Fevereiro (referência demo)',
    notes: 'Confirmar sempre o edital oficial do ano letivo junto da instituição.',
  },
  {
    id: 'req-2',
    universityAcronym: 'UAN',
    course: 'Direito',
    subjects: ['Língua Portuguesa', 'História'],
    examWindow: 'Janeiro – Fevereiro (referência demo)',
    notes: 'Ênfase em interpretação de texto e História contemporânea de Angola.',
  },
  {
    id: 'req-3',
    universityAcronym: 'UAN',
    course: 'Medicina',
    subjects: ['Biologia', 'Química'],
    examWindow: 'Janeiro – Fevereiro (referência demo)',
    notes: 'Conteúdos abrangentes do 10.º ao 12.º ano.',
  },
  {
    id: 'req-4',
    universityAcronym: 'UCAN',
    course: 'Economia / Gestão',
    subjects: ['Matemática Aplicada', 'Língua Portuguesa'],
    examWindow: 'Fevereiro (referência demo)',
    notes: 'Inclui percentagens, juros simples/compostos e compreensão textual.',
  },
  {
    id: 'req-5',
    universityAcronym: 'ISPTEC',
    course: 'Engenharias',
    subjects: ['Matemática', 'Física', 'Língua Portuguesa'],
    examWindow: 'Fevereiro (referência demo)',
    notes: 'Confirmar critérios de ponderação no regulamento oficial.',
  },
];

export const QUICK_EXERCISES = [
  {
    id: 'ex-1',
    subject: 'Matemática',
    question: 'Simplifica a expressão log₃(27) + log₂(8).',
    options: ['4', '5', '6', '7'],
    correctIndex: 2,
    explanation: 'log₃(27) = 3 porque 3³ = 27, e log₂(8) = 3 porque 2³ = 8. Logo 3 + 3 = 6.',
  },
  {
    id: 'ex-2',
    subject: 'Física',
    question: 'No Sistema Internacional (SI), qual é a unidade de Força?',
    options: ['Joule (J)', 'Watt (W)', 'Newton (N)', 'Pascal (Pa)'],
    correctIndex: 2,
    explanation: 'Pela 2.ª Lei de Newton (F = m·a), 1 N = 1 kg·m/s².',
  },
  {
    id: 'ex-3',
    subject: 'Direito',
    question: 'Qual princípio assegura que nenhuma lei ordinária pode contrariar a Constituição?',
    options: ['Princípio da celeridade', 'Primado da Constituição', 'Princípio do contraditório', 'Princípio da oralidade'],
    correctIndex: 1,
    explanation: 'A supremacia ou primado da Constituição obriga todas as normas infraconstitucionais a conformarem-se à CRA.',
  },
];
