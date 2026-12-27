import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MobileScreenId } from '../../data/types';

interface WireframesViewProps {
  onOpenMobileScreen: (screen: MobileScreenId) => void;
  onOpenAdmin: () => void;
}

export function WireframesView({
  onOpenMobileScreen,
  onOpenAdmin,
}: WireframesViewProps) {
  const flows: {
    module: string;
    target: MobileScreenId;
    steps: string[];
  }[] = [
    {
      module: 'A. Onboarding e Perfis Duplos',
      target: 'splash',
      steps: ['Splash', 'Apresentação', 'Pré ou Universitário', 'Registo / Login', 'Universidade', 'Curso', 'Disciplinas'],
    },
    {
      module: 'B. Descoberta e Orientação',
      target: 'home',
      steps: ['Início', 'Alternar Perfil', 'Comparar Universidades', 'Disciplinas Exigidas', 'Plano de Estudos', 'Progresso'],
    },
    {
      module: 'C. Centro de Aprendizagem',
      target: 'learn-hub',
      steps: ['Aprender', 'Curso', 'Módulo & Aula', 'Vídeo Simulado', 'Flashcards', 'Exercícios'],
    },
    {
      module: 'D. Assistente Académico (Protótipo UI)',
      target: 'tutor',
      steps: ['Abrir Assistente', 'Anexar PDF (demo)', 'Pergunta / Passo a passo', 'Plano semanal'],
    },
    {
      module: 'E. Biblioteca Digital',
      target: 'library',
      steps: ['Biblioteca', 'Percurso Hierárquico', 'Detalhe PDF', 'Visualizador PDF', 'Opções / Marcadores'],
    },
    {
      module: 'F. Área Pessoal',
      target: 'profile',
      steps: ['Perfil', 'Favoritos', 'Histórico', 'Downloads', 'Listas', 'Notas', 'Aparência'],
    },
    {
      module: 'G. Simulador de Exames',
      target: 'mock-exams',
      steps: ['Simulados', 'Seleção', 'Instruções', 'Múltipla + Escrita', 'Resultado /20', 'Evolução'],
    },
    {
      module: 'H. Comunidade Académica',
      target: 'community',
      steps: ['Comunidade', 'Publicação', 'Comentários', 'Nova Publicação', 'Perfil Estudante'],
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8 space-y-12">
      <section className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
          Arquitetura de informação
        </p>
        <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
          Wireframes e fluxos de navegação
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Esquemas estruturais das telas principais e mapa de navegação entre os oito módulos mobile (63 telas) e o painel administrativo web (22 telas). Clica em qualquer fluxo para abrir diretamente no protótipo.
        </p>
      </section>

      {/* Low-Fidelity Wireframes */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Wireframes estruturais das principais telas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'Home do Estudante',
              target: 'home' as MobileScreenId,
              blocks: (
                <>
                  <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-8 w-full rounded-lg border border-dashed border-slate-300 dark:border-slate-600" />
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-10 rounded bg-slate-200 dark:bg-slate-700" />
                    ))}
                  </div>
                  <div className="h-16 rounded-lg bg-slate-300 dark:bg-slate-600" />
                  <div className="space-y-2">
                    <div className="h-12 rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="h-12 rounded bg-slate-200 dark:bg-slate-700" />
                  </div>
                </>
              ),
            },
            {
              title: 'Visualizador de PDF',
              target: 'pdf-viewer' as MobileScreenId,
              blocks: (
                <>
                  <div className="h-7 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-44 rounded-lg border border-slate-300 dark:border-slate-600 p-2 space-y-2">
                    <div className="h-3 w-1/2 bg-slate-300 dark:bg-slate-600 rounded" />
                    <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-2 w-5/6 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-8 w-full bg-slate-100 dark:bg-slate-800 rounded mt-3" />
                  </div>
                  <div className="h-8 rounded bg-slate-300 dark:bg-slate-600" />
                </>
              ),
            },
            {
              title: 'Resolução de Simulado',
              target: 'mock-solve' as MobileScreenId,
              blocks: (
                <>
                  <div className="flex justify-between">
                    <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-3 w-12 bg-slate-300 dark:bg-slate-600 rounded" />
                  </div>
                  <div className="h-1.5 rounded bg-slate-300 dark:bg-slate-600" />
                  <div className="h-16 rounded-lg bg-slate-200 dark:bg-slate-700" />
                  <div className="space-y-1.5">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-7 rounded border border-slate-300 dark:border-slate-600" />
                    ))}
                  </div>
                  <div className="h-8 rounded bg-slate-300 dark:bg-slate-600" />
                </>
              ),
            },
            {
              title: 'Admin Web Desktop',
              target: null,
              blocks: (
                <div className="grid grid-cols-[54px_1fr] gap-2 h-[220px]">
                  <div className="rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="space-y-2">
                    <div className="h-6 rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="h-10 rounded bg-slate-300 dark:bg-slate-600" />
                      <div className="h-10 rounded bg-slate-300 dark:bg-slate-600" />
                    </div>
                    <div className="h-28 rounded border border-slate-300 dark:border-slate-600" />
                  </div>
                </div>
              ),
            },
          ].map((wf) => (
            <button
              key={wf.title}
              type="button"
              onClick={() =>
                wf.target ? onOpenMobileScreen(wf.target) : onOpenAdmin()
              }
              className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] p-4 text-left space-y-3 transition-colors cursor-pointer"
            >
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B111A] border border-slate-100 dark:border-slate-800 space-y-2 min-h-[244px]">
                {wf.blocks}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {wf.title}
                </span>
                <ArrowRight size={14} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Navigation Flow Map */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Fluxos de navegação interativos
        </h2>
        <div className="space-y-3">
          {flows.map((flow) => (
            <div
              key={flow.module}
              className="p-5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                  {flow.module}
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenMobileScreen(flow.target)}
                  className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Abrir fluxo</span>
                  <ArrowRight size={13} />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                {flow.steps.map((step, idx) => (
                  <React.Fragment key={step}>
                    <span className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                      {step}
                    </span>
                    {idx < flow.steps.length - 1 && (
                      <ArrowRight size={13} className="text-slate-400 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
