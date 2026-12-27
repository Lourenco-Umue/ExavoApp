import React, { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Scale, TrendingUp } from 'lucide-react';
import { Course, MobileScreenId, StudentTrack, University } from '../../../data/types';
import {
  INITIAL_STUDY_PLAN,
  REQUIRED_EXAM_SUBJECTS,
  StudyPlanTask,
} from '../../../data/learningData';
import { CategoryChip, PrimaryButton } from '../../ui/ReusableKit';

interface TrackScreensProps {
  screen: MobileScreenId;
  track: StudentTrack;
  universities: University[];
  courses: Course[];
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function TrackScreens({
  screen,
  track,
  universities,
  courses,
  navigate,
  showToast,
}: TrackScreensProps) {
  const [uniA, setUniA] = useState(universities[0].id);
  const [uniB, setUniB] = useState(universities[1].id);
  const [tasks, setTasks] = useState<StudyPlanTask[]>(INITIAL_STUDY_PLAN);

  // Comparação de Universidades e Cursos
  if (screen === 'uni-compare') {
    const a = universities.find((u) => u.id === uniA) || universities[0];
    const b = universities.find((u) => u.id === uniB) || universities[1];
    const coursesA = courses.filter((c) => c.universityId === a.id);
    const coursesB = courses.filter((c) => c.universityId === b.id);

    return (
      <div className="p-4 space-y-5 pb-8">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            Orientação universitária
          </p>
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Comparar universidades
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Dados ilustrativos para apoiar a escolha da instituição pretendida.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={uniA}
            onChange={(e) => setUniA(e.target.value)}
            aria-label="Primeira universidade"
            className="h-10 px-2.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs font-medium"
          >
            {universities.map((u) => (
              <option key={u.id} value={u.id}>
                {u.acronym}
              </option>
            ))}
          </select>
          <select
            value={uniB}
            onChange={(e) => setUniB(e.target.value)}
            aria-label="Segunda universidade"
            className="h-10 px-2.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs font-medium"
          >
            {universities.map((u) => (
              <option key={u.id} value={u.id}>
                {u.acronym}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {[
            { label: 'Cidade', left: a.city, right: b.city },
            { label: 'Natureza', left: a.type, right: b.type },
            { label: 'Fundação', left: String(a.founded), right: String(b.founded) },
            { label: 'Faculdades', left: String(a.facultiesCount), right: String(b.facultiesCount) },
            { label: 'Cursos', left: String(a.coursesCount), right: String(b.coursesCount) },
            { label: 'Materiais na biblioteca', left: String(a.documentsCount), right: String(b.documentsCount) },
            { label: 'Exemplos de cursos', left: coursesA.map((c) => c.name).slice(0, 2).join(', ') || 'Vários', right: coursesB.map((c) => c.name).slice(0, 2).join(', ') || 'Vários' },
          ].map((row) => (
            <div key={row.label} className="p-3.5 space-y-1.5">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {row.label}
              </p>
              <div className="grid grid-cols-2 gap-3 font-medium text-slate-900 dark:text-white tabular-nums">
                <span>{row.left}</span>
                <span>{row.right}</span>
              </div>
            </div>
          ))}
        </div>

        <PrimaryButton fullWidth onClick={() => navigate('required-subjects')}>
          <Scale size={15} />
          <span>Ver disciplinas exigidas nos exames</span>
        </PrimaryButton>
      </div>
    );
  }

  // Disciplinas Exigidas nos Exames de Admissão
  if (screen === 'required-subjects') {
    return (
      <div className="p-4 space-y-4 pb-8">
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Referência demonstrativa das provas nucleares mais frequentes. Consulta sempre o edital oficial do ano letivo da instituição.
        </p>
        <div className="space-y-3">
          {REQUIRED_EXAM_SUBJECTS.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
                {item.universityAcronym} · {item.examWindow}
              </p>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {item.course}
              </h2>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Provas: {item.subjects.join(' · ')}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.notes}
              </p>
              <div className="pt-1 flex gap-2">
                <CategoryChip label="Ver provas" onClick={() => navigate('entrance-exams')} />
                <CategoryChip label="Simulado" onClick={() => navigate('mock-exams')} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Plano de Estudos e Calendário de Preparação
  if (screen === 'study-plan') {
    const trackTasks = tasks.filter((t) => t.track === track);
    const doneCount = trackTasks.filter((t) => t.done).length;
    const pct = trackTasks.length ? Math.round((doneCount / trackTasks.length) * 100) : 0;

    return (
      <div className="p-4 space-y-5 pb-8">
        <div className="p-4 rounded-xl bg-[#0E4D8B] dark:bg-[#153558] text-white space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs text-white/85">
              <Calendar size={14} />
              <span>
                {track === 'pre-universitario'
                  ? 'Plano de preparação'
                  : 'Plano do semestre'}
              </span>
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums">{pct}%</span>
          </div>
          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-white/80 tabular-nums">
            {doneCount} de {trackTasks.length} tarefas concluídas esta semana
          </p>
        </div>

        <div className="space-y-2.5">
          {trackTasks.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex items-start gap-3"
            >
              <button
                type="button"
                aria-label={t.done ? 'Marcar como pendente' : 'Marcar como concluída'}
                onClick={() => {
                  setTasks((prev) =>
                    prev.map((item) =>
                      item.id === t.id ? { ...item, done: !item.done } : item
                    )
                  );
                  showToast(t.done ? 'Tarefa reaberta.' : 'Tarefa concluída!');
                }}
                className="mt-0.5 text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer shrink-0"
              >
                {t.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {t.day} · {t.time} · {t.duration}
                </p>
                <p
                  className={`mt-0.5 text-sm font-medium ${
                    t.done
                      ? 'line-through text-slate-400'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {t.title}
                </p>
                <button
                  type="button"
                  onClick={() => navigate(t.targetScreen)}
                  className="mt-1 text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
                >
                  Abrir recurso ({t.subject})
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Acompanhamento de Progresso
  const metrics =
    track === 'pre-universitario'
      ? [
          { subject: 'Matemática', pct: 72, detail: '3 simulados · média 14,5/20' },
          { subject: 'Física', pct: 48, detail: '2 simulados · média 12,8/20' },
          { subject: 'Língua Portuguesa', pct: 64, detail: '4 listas concluídas' },
          { subject: 'História / CRA', pct: 80, detail: '2 simulados · média 15,2/20' },
        ]
      : [
          { subject: 'Cálculo Diferencial I', pct: 66, detail: 'Frequência I preparada' },
          { subject: 'Algoritmos e Estruturas', pct: 58, detail: '5 provas resolvidas' },
          { subject: 'Álgebra Linear', pct: 42, detail: '3 sebentas em leitura' },
          { subject: 'Física Geral I', pct: 70, detail: 'Média simulados 14,0/20' },
        ];

  return (
    <div className="p-4 space-y-5 pb-8">
      <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-[#0E4D8B] dark:text-[#66A6E6]">
          <TrendingUp size={17} />
          <span className="text-xs font-semibold">Progresso académico (demo)</span>
        </div>
        <p className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
          63% do plano concluído
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {track === 'pre-universitario'
            ? 'Ritmo consistente de preparação para os exames de acesso.'
            : 'Bom avanço para as provas de frequência e exame final.'}
        </p>
      </div>

      <div className="space-y-3">
        {metrics.map((m) => (
          <div
            key={m.subject}
            className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">{m.subject}</span>
              <span className="font-mono text-[#0E4D8B] dark:text-[#66A6E6] tabular-nums">{m.pct}%</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0E4D8B] dark:bg-[#4A90D9] rounded-full"
                style={{ width: `${m.pct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{m.detail}</p>
          </div>
        ))}
      </div>

      <PrimaryButton fullWidth onClick={() => navigate('mock-history')}>
        Ver histórico completo de simulados
      </PrimaryButton>
    </div>
  );
}
