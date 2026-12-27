import React, { useState } from 'react';
import { FileUp, Send } from 'lucide-react';
import { AcademicDocument, MobileScreenId, StudentTrack } from '../../../data/types';
import { PrimaryButton } from '../../ui/ReusableKit';

interface TutorMessage {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  attachment?: string;
}

interface TutorScreenProps {
  track: StudentTrack;
  documents: AcademicDocument[];
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function TutorScreen({
  track,
  documents,
  navigate,
  showToast,
}: TutorScreenProps) {
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'm-1',
      role: 'tutor',
      text:
        track === 'pre-universitario'
          ? 'Olá! Esta é a pré-visualização da interface do Assistente Académico. Podes simular dúvidas de exames de admissão, anexar um PDF ou pedir um plano de revisão.'
          : 'Olá! Esta é a pré-visualização da interface do Assistente Académico. Podes simular explicações passo a passo sobre disciplinas universitárias, anexar sebentas ou pedir exercícios.',
    },
  ]);
  const [input, setInput] = useState('');
  const [attachedPdf, setAttachedPdf] = useState<string | null>(null);

  const sendSimulatedReply = (prompt: string, attachment?: string | null) => {
    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: prompt,
      attachment: attachment || undefined,
    };

    let replyText =
      'Resposta demonstrativa do protótipo: para dominar este tema, divide o estudo em definição base, exemplo resolvido e 3 exercícios práticos cronometrados.';

    const p = prompt.toLowerCase();
    if (p.includes('passo') || p.includes('limite') || p.includes('explic')) {
      replyText =
        'Explicação passo a passo (exemplo demonstrativo):\n1. Identifica o tipo de indeterminação (ex.: 0/0).\n2. Fatoriza numerador e denominador pelo termo anulador.\n3. Simplifica o fator comum e substitui novamente o valor de x.\n4. Confirma o resultado com a folha de exercícios na Biblioteca.';
    } else if (p.includes('plano') || p.includes('revis')) {
      replyText =
        'Plano de revisão semanal sugerido (exemplo demonstrativo):\n• Segunda: 45 min de teoria e fórmulas base.\n• Quarta: 1 prova anterior sem consulta.\n• Sexta: revisão dos erros + 15 min de flashcards.\n• Sábado: simulado completo cronometrado.';
    } else if (p.includes('exerc')) {
      replyText =
        'Exercício proposto (demo): Calcula lim (x→3) (x² − 9) / (x − 3). Dica: usa diferença de quadrados no numerador. Podes conferir mais questões no separador Aprender → Exercícios.';
    } else if (attachment) {
      replyText = `Documento "${attachment}" anexado (simulação visual). Na versão final, o assistente poderá resumir os tópicos principais e gerar perguntas a partir do ficheiro.`;
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: `t-${Date.now() + 1}`, role: 'tutor', text: replyText },
    ]);
    setInput('');
    setAttachedPdf(null);
  };

  const quickPrompts = [
    'Explicação passo a passo de limites',
    'Criar plano de revisão semanal',
    'Sugerir um exercício rápido',
  ];

  return (
    <div className="min-h-full flex flex-col justify-between p-4 gap-3">
      {/* Prototype Disclosure */}
      <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
        Protótipo visual do tutor virtual (respostas simuladas localmente, sem API ou IA conectada nesta fase).
      </div>

      {/* Chat Thread */}
      <div className="flex-1 space-y-3 overflow-y-auto subtle-scroll pr-0.5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-[#0E4D8B] text-white dark:bg-[#2F75BA]'
                  : 'bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              {msg.attachment && (
                <p className="mb-1 text-[10px] font-mono opacity-85">
                  PDF: {msg.attachment}
                </p>
              )}
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => sendSimulatedReply(qp)}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 hover:border-[#0E4D8B] cursor-pointer"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Attached PDF preview */}
      {attachedPdf && (
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-200">
          <span className="truncate">Anexo demo: {attachedPdf}</span>
          <button
            type="button"
            onClick={() => setAttachedPdf(null)}
            className="ml-2 text-red-600 cursor-pointer"
          >
            Remover
          </button>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim() && !attachedPdf) return;
          sendSimulatedReply(input.trim() || 'Analisar documento anexado', attachedPdf);
        }}
        className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800"
      >
        <button
          type="button"
          onClick={() => {
            setAttachedPdf(documents[0]?.shortTitle + '.pdf');
            showToast('PDF de demonstração anexado.');
          }}
          aria-label="Anexar PDF de demonstração"
          className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#0E4D8B] cursor-pointer shrink-0"
        >
          <FileUp size={17} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Faz uma pergunta sobre a matéria..."
          className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B]"
        />
        <PrimaryButton type="submit" aria-label="Enviar mensagem">
          <Send size={15} />
        </PrimaryButton>
      </form>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => navigate('study-plan')}
          className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
        >
          Ver plano de estudos personalizado
        </button>
      </div>
    </div>
  );
}
