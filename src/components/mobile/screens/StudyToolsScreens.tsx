import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Timer,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { MobileScreenId, MockExam, MockResult } from '../../../data/types';
import { PrimaryButton, SecondaryButton } from '../../ui/ReusableKit';

interface StudyToolsProps {
  screen: MobileScreenId;
  exams: MockExam[];
  selectedExamId: string;
  setSelectedExamId: (id: string) => void;
  history: MockResult[];
  onFinishExam: (result: MockResult) => void;
  latestResult: MockResult | null;
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function StudyToolsScreens({
  screen,
  exams,
  selectedExamId,
  setSelectedExamId,
  history,
  onFinishExam,
  latestResult,
  navigate,
  showToast,
}: StudyToolsProps) {
  const exam = exams.find((e) => e.id === selectedExamId) || exams[0];

  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const avgScore =
    history.length > 0
      ? (history.reduce((sum, r) => sum + r.scoreOutOf20, 0) / history.length).toFixed(1)
      : '0.0';

  // 41. Área de simulados
  if (screen === 'mock-exams') {
    return (
      <div className="p-4 space-y-5 pb-8">
        <div className="p-4 rounded-xl bg-[#0E4D8B] dark:bg-[#153558] text-white space-y-3">
          <p className="text-[11px] text-white/80">Desempenho médio (escala angolana)</p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-display font-bold tabular-nums">
              {avgScore} <span className="text-base font-normal text-white/75">/ 20</span>
            </p>
            <button
              type="button"
              onClick={() => navigate('mock-history')}
              className="inline-flex items-center gap-1 text-xs font-medium text-white/95 hover:underline cursor-pointer"
            >
              <TrendingUp size={14} />
              <span>Ver evolução</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => navigate('mock-select')}
            className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-left cursor-pointer hover:border-[#0E4D8B]"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Escolher prova</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{exams.length} disponíveis</p>
          </button>
          <button
            type="button"
            onClick={() => navigate('mock-timer')}
            className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-left cursor-pointer hover:border-[#0E4D8B]"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Cronómetro</p>
            <p className="mt-0.5 text-[11px] text-slate-500 font-mono tabular-nums">
              {formatTime(timerSeconds)}
            </p>
          </button>
        </div>

        <section className="space-y-2.5">
          <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
            Simulados recomendados
          </h2>
          {exams.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setSelectedExamId(ex.id);
                setQuestionIdx(0);
                setAnswers({});
                setWrittenAnswers({});
                setFlagged([]);
                navigate('mock-instructions');
              }}
              className="w-full p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 hover:border-[#0E4D8B] text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
                  {ex.universityAcronym} · {ex.subjectName} · {ex.difficulty}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {ex.title}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {ex.questions.length} questões · {ex.durationMinutes} min
                </p>
              </div>
              <ChevronRight size={17} className="text-slate-400 shrink-0" />
            </button>
          ))}
        </section>
      </div>
    );
  }

  // 42. Seleção de prova
  if (screen === 'mock-select') {
    return (
      <div className="p-4 space-y-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Seleciona uma prova simulada para consultar as instruções e iniciar.
        </p>
        {exams.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => {
              setSelectedExamId(ex.id);
              setQuestionIdx(0);
              setAnswers({});
              setWrittenAnswers({});
              navigate('mock-instructions');
            }}
            className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer ${
              selectedExamId === ex.id
                ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
                : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
            }`}
          >
            <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
              {ex.universityAcronym} · {ex.year} · {ex.difficulty}
            </p>
            <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {ex.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {ex.questions.length} questões de escolha múltipla · {ex.durationMinutes} min · {ex.attempts} tentativas
            </p>
          </button>
        ))}
      </div>
    );
  }

  // 43. Instruções do simulado
  if (screen === 'mock-instructions') {
    return (
      <div className="p-4 space-y-5">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            {exam.universityAcronym} · {exam.subjectName}
          </p>
          <h1 className="text-lg font-display font-bold text-slate-900 dark:text-white">
            {exam.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {exam.questions.length} questões · {exam.durationMinutes} minutos · Escala 0–20 valores
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Antes de começar
          </h2>
          <p>01. As questões de escolha múltipla têm correção automática sobre 20 valores.</p>
          <p>02. Questões de desenvolvimento apresentam o critério de resposta esperada no final.</p>
          <p>03. Podes saltar diretamente entre questões ou marcar para revisão antes de entregar.</p>
        </div>

        <div className="space-y-2.5">
          <PrimaryButton
            fullWidth
            size="lg"
            onClick={() => {
              setQuestionIdx(0);
              setAnswers({});
              setWrittenAnswers({});
              setFlagged([]);
              setTimerSeconds(exam.durationMinutes * 60);
              setTimerRunning(true);
              navigate('mock-solve');
            }}
          >
            Iniciar simulado agora
          </PrimaryButton>
          <SecondaryButton fullWidth onClick={() => navigate('mock-timer')}>
            Ajustar cronómetro antes
          </SecondaryButton>
        </div>
      </div>
    );
  }

  // 44. Resolução de questões
  if (screen === 'mock-solve') {
    const q = exam.questions[questionIdx];
    const selectedOpt = answers[q.id];
    const isFlagged = flagged.includes(q.id);
    const progressPct = ((questionIdx + 1) / exam.questions.length) * 100;

    const handleSubmit = () => {
      setTimerRunning(false);
      const mcQuestions = exam.questions.filter((item) => item.type !== 'written');
      let correct = 0;
      mcQuestions.forEach((item) => {
        if (answers[item.id] === item.correctIndex) correct += 1;
      });
      const denom = Math.max(1, mcQuestions.length);
      const score = Number(((correct / denom) * 20).toFixed(1));
      onFinishExam({
        id: `res-${Date.now()}`,
        examId: exam.id,
        examTitle: exam.title,
        date: 'Agora mesmo',
        scoreOutOf20: score,
        correctCount: correct,
        totalQuestions: mcQuestions.length,
        timeSpentSeconds: Math.max(30, exam.durationMinutes * 60 - timerSeconds),
        answers,
        writtenAnswers,
      });
      navigate('mock-result');
    };

    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            Questão {questionIdx + 1} / {exam.questions.length}
          </span>
          <button
            type="button"
            onClick={() => navigate('mock-timer')}
            className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0E4D8B] dark:text-[#66A6E6] tabular-nums cursor-pointer"
          >
            <Timer size={14} />
            <span>{formatTime(timerSeconds)}</span>
          </button>
        </div>

        <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0E4D8B] dark:bg-[#4A90D9] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Navegação rápida por número da questão */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {exam.questions.map((item, idx) => {
            const isCurrent = idx === questionIdx;
            const isAnswered =
              item.type === 'written'
                ? Boolean((writtenAnswers[item.id] || '').trim())
                : answers[item.id] !== undefined;
            const isMarked = flagged.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setQuestionIdx(idx)}
                className={`min-w-[34px] h-8 rounded-lg font-mono text-xs font-semibold border transition-colors cursor-pointer shrink-0 tabular-nums ${
                  isCurrent
                    ? 'bg-[#0E4D8B] dark:bg-[#2F75BA] text-white border-[#0E4D8B] dark:border-[#2F75BA]'
                    : isMarked
                    ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                    : isAnswered
                    ? 'bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6] border-[#0E4D8B]/30 dark:border-[#4A90D9]/40'
                    : 'bg-white dark:bg-[#111A26] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
              {q.topic} · {q.type === 'written' ? 'Resposta escrita' : 'Escolha múltipla'}
            </span>
            <button
              type="button"
              onClick={() => {
                setFlagged((prev) =>
                  isFlagged ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                );
              }}
              className={`inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer ${
                isFlagged ? 'text-[#B45309] dark:text-amber-400' : 'text-slate-400'
              }`}
            >
              <Flag size={13} fill={isFlagged ? 'currentColor' : 'none'} />
              <span>{isFlagged ? 'Marcada' : 'Marcar'}</span>
            </button>
          </div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
            {q.question}
          </h2>
        </div>

        {q.type === 'written' ? (
          <div className="space-y-2">
            <label
              htmlFor={`written-${q.id}`}
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Apresenta o teu raciocínio ou resolução final
            </label>
            <textarea
              id={`written-${q.id}`}
              rows={5}
              value={writtenAnswers[q.id] || ''}
              onChange={(e) =>
                setWrittenAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
              }
              placeholder="Escreve aqui os passos principais da tua resolução..."
              className="w-full p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:border-[#0E4D8B] resize-none"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              No resultado final poderás comparar a tua resposta com o critério de correção esperado.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const active = selectedOpt === idx;
              const letter = String.fromCharCode(65 + idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9] text-slate-900 dark:text-white'
                      : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#0E4D8B] text-white dark:bg-[#2F75BA]'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex gap-2.5 pt-2">
          <SecondaryButton
            className="flex-1"
            disabled={questionIdx === 0}
            onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
          >
            Anterior
          </SecondaryButton>
          {questionIdx < exam.questions.length - 1 ? (
            <PrimaryButton
              className="flex-1"
              onClick={() => setQuestionIdx((i) => i + 1)}
            >
              Seguinte
            </PrimaryButton>
          ) : (
            <PrimaryButton className="flex-1" onClick={handleSubmit}>
              Finalizar prova
            </PrimaryButton>
          )}
        </div>
      </div>
    );
  }

  // 45. Cronómetro
  if (screen === 'mock-timer') {
    const presets = [
      { label: '15 min', sec: 15 * 60 },
      { label: '25 min', sec: 25 * 60 },
      { label: '45 min', sec: 45 * 60 },
      { label: '90 min', sec: 90 * 60 },
    ];
    return (
      <div className="p-5 flex flex-col items-center space-y-6">
        <div className="text-center">
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            Foco e gestão de tempo
          </p>
          <h1 className="mt-1 text-lg font-display font-bold text-slate-900 dark:text-white">
            Cronómetro de estudo
          </h1>
        </div>

        <div className="w-48 h-48 rounded-full border-4 border-[#0E4D8B]/20 dark:border-[#4A90D9]/25 bg-white dark:bg-[#111A26] flex flex-col items-center justify-center shadow-sm">
          <span className="text-4xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {formatTime(timerSeconds)}
          </span>
          <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {timerRunning ? 'A decorrer' : 'Em pausa'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 w-full">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setTimerSeconds(p.sec);
                showToast(`Cronómetro definido para ${p.label}.`);
              }}
              className="py-2 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-xs font-mono font-medium hover:border-[#0E4D8B] cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex gap-3 w-full">
          <PrimaryButton
            className="flex-1"
            onClick={() => setTimerRunning((r) => !r)}
          >
            {timerRunning ? <Pause size={16} /> : <Play size={16} />}
            <span>{timerRunning ? 'Pausar' : 'Iniciar'}</span>
          </PrimaryButton>
          <SecondaryButton
            onClick={() => {
              setTimerRunning(false);
              setTimerSeconds(25 * 60);
            }}
            aria-label="Reiniciar cronómetro"
          >
            <RotateCcw size={16} />
          </SecondaryButton>
        </div>
      </div>
    );
  }

  // 46. Resultado do simulado
  if (screen === 'mock-result') {
    const res = latestResult || history[history.length - 1];
    const passed = res.scoreOutOf20 >= 10;
    return (
      <div className="p-4 space-y-5 pb-8">
        <div
          className={`p-5 rounded-xl border text-center space-y-2 ${
            passed
              ? 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/50'
              : 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900/50'
          }`}
        >
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {passed ? 'Aprovado na simulação' : 'Recomendado rever os tópicos'}
          </p>
          <p className="text-4xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {res.scoreOutOf20.toFixed(1)} <span className="text-lg font-normal text-slate-500">/ 20</span>
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            {res.correctCount} de {res.totalQuestions} corretas · {Math.round(res.timeSpentSeconds / 60)} min
          </p>
        </div>

        <section className="space-y-2.5">
          <h2 className="text-sm font-display font-semibold">Correção comentada</h2>
          {exam.questions.map((q, idx) => {
            if (q.type === 'written') {
              const studentText = (res.writtenAnswers?.[q.id] || '').trim();
              return (
                <div
                  key={q.id}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {idx + 1}. {q.question}
                    </p>
                    <span className="text-[10px] font-medium text-[#0E4D8B] dark:text-[#66A6E6] shrink-0">
                      Autoavaliação
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 text-[11px] text-slate-700 dark:text-slate-300">
                    <span className="font-semibold block mb-0.5">A tua resposta:</span>
                    {studentText || 'Sem resposta escrita submetida.'}
                  </div>
                  {q.expectedAnswer && (
                    <div className="p-2.5 rounded-lg bg-[#EFF6FC] dark:bg-[#13253A] text-[11px] text-slate-700 dark:text-slate-200">
                      <span className="font-semibold text-[#0E4D8B] dark:text-[#66A6E6] block mb-0.5">
                        Critério de correção esperado:
                      </span>
                      {q.expectedAnswer}
                    </div>
                  )}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              );
            }

            const userAns = res.answers[q.id];
            const ok = userAns === q.correctIndex;
            return (
              <div
                key={q.id}
                className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {idx + 1}. {q.question}
                  </p>
                  {ok ? (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle size={16} className="text-red-600 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  Resposta correta: {q.options[q.correctIndex]}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {q.explanation}
                </p>
              </div>
            );
          })}
        </section>

        <div className="flex gap-2.5">
          <SecondaryButton className="flex-1" onClick={() => navigate('mock-history')}>
            Ver histórico
          </SecondaryButton>
          <PrimaryButton className="flex-1" onClick={() => navigate('mock-exams')}>
            Novo simulado
          </PrimaryButton>
        </div>
      </div>
    );
  }

  // 47. Histórico de desempenho
  const maxBar = 20;
  return (
    <div className="p-4 space-y-5">
      <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Evolução (valores sobre 20)</p>
          <p className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {avgScore} média geral
          </p>
        </div>
        <div className="flex items-end gap-3 h-36 pt-4 border-b border-slate-100 dark:border-slate-800">
          {history.slice(-6).map((r, i) => {
            const pct = Math.max(12, (r.scoreOutOf20 / maxBar) * 100);
            return (
              <div key={r.id || i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {r.scoreOutOf20.toFixed(0)}
                </span>
                <div
                  className="w-full max-w-[32px] rounded-t-md bg-[#0E4D8B] dark:bg-[#4A90D9] transition-all"
                  style={{ height: `${pct}%` }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <section className="space-y-2.5">
        <h2 className="text-sm font-display font-semibold">Registo de tentativas</h2>
        {history.map((r) => (
          <div
            key={r.id}
            className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {r.examTitle}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {r.date} · {r.correctCount}/{r.totalQuestions} certas
              </p>
            </div>
            <span className="text-base font-mono font-bold text-[#0E4D8B] dark:text-[#66A6E6] tabular-nums shrink-0">
              {r.scoreOutOf20.toFixed(1)}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
