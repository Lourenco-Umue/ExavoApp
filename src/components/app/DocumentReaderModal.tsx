import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AcademicDocument } from '../../data/types';

interface DocumentReaderModalProps {
  doc: AcademicDocument | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (docId: string) => void;
  onRecordHistory: (doc: AcademicDocument, pageNumber: number, progress: number) => void;
  onDownloadRecorded: (doc: AcademicDocument) => void;
}

export function DocumentReaderModal({
  doc,
  isFavorite,
  onClose,
  onToggleFavorite,
  onRecordHistory,
  onDownloadRecorded,
}: DocumentReaderModalProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [fontSize, setFontSize] = useState(15);

  const pages = doc?.pdfPages?.length
    ? doc.pdfPages
    : [
        {
          number: 1,
          heading: doc?.title ?? 'Documento',
          sections: [
            {
              title: 'Resumo',
              content: doc?.description ?? 'Conteúdo académico disponível para leitura.',
            },
          ],
        },
      ];

  useEffect(() => {
    setPageIndex(0);
  }, [doc?.id]);

  useEffect(() => {
    if (!doc) return;
    const progress = Math.round(((pageIndex + 1) / Math.max(1, pages.length)) * 100);
    onRecordHistory(doc, pageIndex + 1, progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc?.id, pageIndex]);

  if (!doc) return null;

  const currentPage = pages[pageIndex] ?? pages[0];

  const handleDownloadPdf = () => {
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const margin = 48;
    const maxW = pageW - margin * 2;

    pages.forEach((p, idx) => {
      if (idx > 0) pdf.addPage();
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(14, 77, 139);
      pdf.text(`EXAVO · ${doc.universityAcronym} · ${doc.subjectName}`, margin, 48);

      pdf.setFontSize(17);
      pdf.setTextColor(15, 23, 42);
      const titleLines = pdf.splitTextToSize(doc.title, maxW) as string[];
      pdf.text(titleLines, margin, 74);

      let y = 74 + titleLines.length * 22 + 8;
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, y, pageW - margin, y);
      y += 26;

      pdf.setFontSize(13);
      pdf.setTextColor(30, 41, 59);
      pdf.text(p.heading, margin, y);
      y += 24;

      p.sections.forEach((sec) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.setTextColor(15, 23, 42);
        pdf.text(sec.title, margin, y);
        y += 16;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10.5);
        pdf.setTextColor(51, 65, 85);
        const lines = pdf.splitTextToSize(sec.content, maxW) as string[];
        pdf.text(lines, margin, y);
        y += lines.length * 15 + 10;

        if (sec.formula) {
          pdf.setFillColor(241, 245, 249);
          pdf.rect(margin, y - 10, maxW, 26, 'F');
          pdf.setFont('courier', 'bold');
          pdf.setFontSize(10.5);
          pdf.setTextColor(14, 77, 139);
          pdf.text(sec.formula, margin + 10, y + 6);
          y += 30;
        }
        y += 8;
      });

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(148, 163, 184);
      pdf.text(`Página ${idx + 1} de ${pages.length} · ${doc.author}`, margin, 800);
    });

    const safeName = doc.shortTitle.replace(/[^a-zA-Z0-9À-ÿ_-]+/g, '_').slice(0, 60) || 'documento_exavo';
    pdf.save(`${safeName}.pdf`);
    onDownloadRecorded(doc);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
    >
      {/* Top reader bar */}
      <div className="h-14 shrink-0 px-4 lg:px-6 bg-white dark:bg-[#111A26] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <FileText size={18} className="text-[#0E4D8B] dark:text-[#66A6E6] shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white truncate">
              {doc.title}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {doc.universityAcronym} · {doc.subjectName} · {doc.year}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(12, s - 1))}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Reduzir texto"
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(20, s + 1))}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Aumentar texto"
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(doc.id)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
              isFavorite
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark size={14} fill={isFavorite ? 'currentColor' : 'none'} />
            <span className="hidden sm:inline">{isFavorite ? 'Guardado' : 'Favorito'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-3 py-1.5 rounded-lg bg-[#0E4D8B] hover:bg-[#0B3D6F] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={14} />
            <span className="hidden sm:inline">Descarregar PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Fechar leitor"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Document body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center">
        <article className="w-full max-w-3xl bg-white dark:bg-[#111A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-10 space-y-6 h-fit">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{doc.category} · {doc.facultyName}</span>
            <span className="font-mono">Página {pageIndex + 1} / {pages.length}</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">
            {currentPage.heading}
          </h3>

          <div className="space-y-6">
            {currentPage.sections.map((section, idx) => (
              <section key={idx} className="space-y-2.5">
                <h4 className="text-sm font-semibold text-[#0E4D8B] dark:text-[#66A6E6]">
                  {section.title}
                </h4>
                <p
                  className="text-slate-700 dark:text-slate-200 leading-relaxed"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {section.content}
                </p>
                {section.formula && (
                  <div className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-sm text-[#0E4D8B] dark:text-[#7AB8F5]">
                    {section.formula}
                  </div>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>

      {/* Bottom pagination bar */}
      <div className="h-14 shrink-0 px-4 bg-white dark:bg-[#111A26] border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-4">
        <button
          type="button"
          disabled={pageIndex === 0}
          onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft size={14} />
          <span>Anterior</span>
        </button>
        <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
          {pageIndex + 1} de {pages.length}
        </span>
        <button
          type="button"
          disabled={pageIndex >= pages.length - 1}
          onClick={() => setPageIndex((i) => Math.min(pages.length - 1, i + 1))}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
        >
          <span>Seguinte</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
