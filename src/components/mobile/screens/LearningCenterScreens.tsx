import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileText,
  Layers,
  MessageSquare,
  Play,
  RotateCw,
  XCircle,
} from 'lucide-react';
import { MobileScreenId, StudentTrack } from '../../../data/types';
import {
  FLASHCARDS_DATA,
  LEARNING_COURSES,
  LearningCourse,
  LearningLesson,
  QUICK_EXERCISES,
} from '../../../data/learningData';
import { CategoryChip, PrimaryButton, SecondaryButton } from '../../ui/ReusableKit';

interface LearningCenterProps {
  screen: MobileScreenId;
  track: StudentTrack;
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function LearningCenterScreens({
  screen,
  track,
  navigate,
  showToast,
}: LearningCenterProps) {
  const [filterTrack, setFilterTrack] = useState<'todos' | 'pre-universitario' | 'universitario'>(
    'todos'
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string>(LEARNING_COURSES[0].id);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    LEARNING_COURSES[0].modules[0].lessons[0].id
  );
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(['l-1', 'l-2', 'lc-l1', 'ld-1', 'lf-1']);
  const [playingLesson, setPlayingLesson] = useState(false);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quick exercises state
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, number>>({});

  const course: LearningCourse =
    LEARNING_COURSES.find((c) => c.id === selectedCourseId) || LEARNING_COURSES[0];
  const allLessons: LearningLesson[] = course.modules.flatMap((m) => m.lessons);
  const lesson: LearningLesson =
    allLessons.find((l) => l.id === selectedLessonId) || allLessons[0];

  // Centro de Aprendizagem — Hub
  if (screen === 'learn-hub') {
    const visibleCourses = LEARNING_COURSES.filter((c) =>
      filterTrack === 'todos' ? true : c.track === filterTrack || c.track === 'ambos'
    );

    return (
      <div className="p-4 space-y-5 pb-8">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            {track === 'pre-universitario'
              ? 'Trilho Pré-Universitário'
              : 'Trilho Universitário'}
          </p>
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Centro de Aprendizagem
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cursos, aulas, vídeos, flashcards e exercícios organizados por objetivo.
          </p>
        </div>

        {/* Interactive Learning Tool Shortcuts */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => navigate('flashcards')}
            className="p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] text-left cursor-pointer space-y-1"
          >
            <Layers size={17} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Flashcards</p>
            <p className="text-[10px] text-slate-500 tabular-nums">{FLASHCARDS_DATA.length} cartões</p>
          </button>
          <button
            type="button"
            onClick={() => navigate('exercises')}
            className="p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] text-left cursor-pointer space-y-1"
          >
            <CheckCircle2 size={17} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Exercícios</p>
            <p className="text-[10px] text-slate-500 tabular-nums">Correção imediata</p>
          </button>
          <button
            type="button"
            onClick={() => navigate('tutor')}
            className="p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] text-left cursor-pointer space-y-1"
          >
            <MessageSquare size={17} className="text-[#B45309] dark:text-amber-400" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Assistente</p>
            <p className="text-[10px] text-slate-500">Tutor (demo)</p>
          </button>
        </div>

        {/* Filter by Track */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <CategoryChip
            label="Todos"
            active={filterTrack === 'todos'}
            onClick={() => setFilterTrack('todos')}
          />
          <CategoryChip
            label="Pré-Universitário"
            active={filterTrack === 'pre-universitario'}
            onClick={() => setFilterTrack('pre-universitario')}
          />
          <CategoryChip
            label="Universitário"
            active={filterTrack === 'universitario'}
            onClick={() => setFilterTrack('universitario')}
          />
        </div>

        {/* Courses */}
        <section className="space-y-3">
          {visibleCourses.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCourseId(c.id);
                navigate('learn-course');
              }}
              className="w-full p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] text-left space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
                    {c.level} · {c.subject} · {c.durationTotal}
                  </p>
                  <h2 className="mt-1 text-sm font-display font-semibold text-slate-900 dark:text-white leading-snug">
                    {c.title}
                  </h2>
                </div>
                <ChevronRight size={17} className="text-slate-400 shrink-0 mt-1" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {c.description}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${c.progress}%`, backgroundColor: c.accentColor }}
                  />
                </div>
                <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                  {c.progress}%
                </span>
              </div>
            </button>
          ))}
        </section>
      </div>
    );
  }

  // Course Details & Modules
  if (screen === 'learn-course') {
    return (
      <div className="p-4 space-y-5 pb-8">
        <div
          className="p-4 rounded-xl text-white space-y-2"
          style={{ backgroundColor: course.accentColor }}
        >
          <p className="text-[11px] text-white/80">
            {course.level} · {course.durationTotal}
          </p>
          <h1 className="text-lg font-display font-bold leading-snug">
            {course.title}
          </h1>
          <p className="text-xs text-white/85">{course.instructor}</p>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {course.description}
        </p>

        <div className="space-y-4">
          {course.modules.map((mod) => (
            <section key={mod.id} className="space-y-2">
              <h2 className="text-xs font-display font-semibold text-slate-700 dark:text-slate-300">
                {mod.title}
              </h2>
              <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                {mod.lessons.map((les) => {
                  const done = completedLessonIds.includes(les.id);
                  return (
                    <button
                      key={les.id}
                      type="button"
                      onClick={() => {
                        setSelectedLessonId(les.id);
                        setPlayingLesson(false);
                        navigate('learn-lesson');
                      }}
                      className="w-full p-3.5 flex items-center gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          done
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 size={16} />
                        ) : les.type === 'Vídeo' ? (
                          <Play size={14} />
                        ) : (
                          <FileText size={14} />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {les.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {les.type} · {les.duration}
                        </p>
                      </div>
                      <ChevronRight size={15} className="text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  // Lesson Player Screen
  if (screen === 'learn-lesson') {
    const isDone = completedLessonIds.includes(lesson.id);
    return (
      <div className="p-4 space-y-5 pb-8">
        {/* Simulated Educational Video Stage */}
        <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 text-white flex flex-col items-center justify-center p-4 text-center">
          <button
            type="button"
            onClick={() => {
              setPlayingLesson((p) => !p);
              showToast(playingLesson ? 'Vídeo em pausa (demo)' : 'Reprodução simulada iniciada');
            }}
            className="w-14 h-14 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm flex items-center justify-center cursor-pointer transition-colors"
            aria-label={playingLesson ? 'Pausar aula' : 'Reproduzir aula'}
          >
            <Play size={22} className="ml-0.5" fill="currentColor" />
          </button>
          <p className="mt-3 text-xs font-medium text-white/90">
            {playingLesson ? 'A reproduzir aula demonstrativa · 02:14 / ' + lesson.duration : lesson.type + ' · ' + lesson.duration}
          </p>
          <div className="absolute bottom-3 left-3 right-3 h-1 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all"
              style={{ width: playingLesson ? '32%' : '8%' }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            {course.subject} · {lesson.type}
          </p>
          <h1 className="text-lg font-display font-bold text-slate-900 dark:text-white leading-snug">
            {lesson.title}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {lesson.summary}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
            Pontos-chave da lição
          </h2>
          {lesson.keyPoints.map((kp, i) => (
            <p key={i} className="text-xs text-slate-600 dark:text-slate-300 flex gap-2">
              <span className="font-mono text-[#0E4D8B] dark:text-[#66A6E6]">0{i + 1}.</span>
              <span>{kp}</span>
            </p>
          ))}
        </div>

        <div className="space-y-2.5">
          <PrimaryButton
            fullWidth
            onClick={() => {
              setCompletedLessonIds((prev) =>
                isDone ? prev.filter((id) => id !== lesson.id) : [...prev, lesson.id]
              );
              showToast(isDone ? 'Marcada como pendente.' : 'Lição concluída!');
            }}
          >
            <CheckCircle2 size={16} />
            <span>{isDone ? 'Lição concluída' : 'Marcar como concluída'}</span>
          </PrimaryButton>
          <div className="grid grid-cols-2 gap-2">
            <SecondaryButton onClick={() => navigate('library')}>
              <BookOpen size={14} />
              <span>PDF de apoio</span>
            </SecondaryButton>
            <SecondaryButton onClick={() => navigate('tutor')}>
              <MessageSquare size={14} />
              <span>Tirar dúvida</span>
            </SecondaryButton>
          </div>
        </div>
      </div>
    );
  }

  // Interactive Flashcards
  if (screen === 'flashcards') {
    const card = FLASHCARDS_DATA[cardIdx];
    return (
      <div className="p-4 space-y-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#0E4D8B] dark:text-[#66A6E6]">{card.subject}</span>
          <span className="font-mono text-slate-500 tabular-nums">
            {cardIdx + 1} / {FLASHCARDS_DATA.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className={`w-full min-h-[250px] p-6 rounded-2xl border flex flex-col items-center justify-center text-center transition-colors cursor-pointer space-y-4 ${
            flipped
              ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
              : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
          }`}
        >
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {flipped ? 'Resposta' : 'Pergunta — toca para revelar'}
          </span>
          <p className="text-base font-display font-semibold text-slate-900 dark:text-white leading-relaxed">
            {flipped ? card.back : card.front}
          </p>
          {!flipped && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dica: {card.hint}
            </p>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            <RotateCw size={13} />
            <span>{flipped ? 'Voltar à pergunta' : 'Virar cartão'}</span>
          </span>
        </button>

        <div className="flex gap-2.5">
          <SecondaryButton
            className="flex-1"
            onClick={() => {
              setFlipped(false);
              setCardIdx((i) => (i === 0 ? FLASHCARDS_DATA.length - 1 : i - 1));
            }}
          >
            Anterior
          </SecondaryButton>
          <PrimaryButton
            className="flex-1"
            onClick={() => {
              setFlipped(false);
              setCardIdx((i) => (i + 1) % FLASHCARDS_DATA.length);
            }}
          >
            Próximo cartão
          </PrimaryButton>
        </div>
      </div>
    );
  }

  // Quick Exercises Screen
  return (
    <div className="p-4 space-y-4 pb-8">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Pratica conceitos essenciais com correção imediata e explicação passo a passo.
      </p>
      {QUICK_EXERCISES.map((ex, i) => {
        const chosen = exerciseAnswers[ex.id];
        const answered = typeof chosen === 'number';
        const correct = chosen === ex.correctIndex;
        return (
          <div
            key={ex.id}
            className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
              Exercício 0{i + 1} · {ex.subject}
            </p>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
              {ex.question}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {ex.options.map((opt, idx) => {
                const isSelected = chosen === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setExerciseAnswers((prev) => ({ ...prev, [ex.id]: idx }))
                    }
                    className={`py-2.5 px-3 rounded-lg border text-xs font-medium text-left cursor-pointer transition-colors ${
                      isSelected
                        ? idx === ex.correctIndex
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                          : 'bg-red-50 dark:bg-red-950/40 border-red-500 text-red-800 dark:text-red-300'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {answered && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2 text-xs">
                {correct ? (
                  <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={15} className="text-red-600 shrink-0 mt-0.5" />
                )}
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {ex.explanation}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
