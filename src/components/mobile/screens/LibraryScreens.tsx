import React, { useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Flag,
  FolderPlus,
  Minus,
  MoreHorizontal,
  Plus,
  Search,
  Share2,
  Star,
  X,
} from 'lucide-react';
import { AcademicDocument, MobileScreenId } from '../../../data/types';
import {
  CategoryChip,
  DocumentCard,
  DocumentCoverThumb,
  PDFPreview,
  PrimaryButton,
  SearchBar,
  SecondaryButton,
} from '../../ui/ReusableKit';

interface LibraryProps {
  screen: MobileScreenId;
  documents: AcademicDocument[];
  selectedDocId: string;
  favoriteIds: string[];
  downloadedIds: string[];
  bookmarkedPages: Record<string, number[]>;
  onToggleBookmarkPage: (docId: string, pageNum: number) => void;
  onOpenDocument: (id: string) => void;
  onOpenOptions: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleDownload: (id: string) => void;
  onOpenFilters: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function LibraryScreens({
  screen,
  documents,
  selectedDocId,
  favoriteIds,
  downloadedIds,
  bookmarkedPages,
  onToggleBookmarkPage,
  onOpenDocument,
  onOpenOptions,
  onToggleFavorite,
  onToggleDownload,
  onOpenFilters,
  searchQuery,
  setSearchQuery,
  navigate,
  showToast,
}: LibraryProps) {
  const [pdfPageIdx, setPdfPageIdx] = useState(0);
  const [pdfZoom, setPdfZoom] = useState(100);
  const [pdfSearchOpen, setPdfSearchOpen] = useState(false);
  const [pdfSearchTerm, setPdfSearchTerm] = useState('');

  const doc = documents.find((d) => d.id === selectedDocId) || documents[0];
  const isFav = favoriteIds.includes(doc.id);
  const isDownloaded = downloadedIds.includes(doc.id);

  // 21. Biblioteca de documentos hierárquica
  if (screen === 'library') {
    const libraryTabs: { label: string; target: MobileScreenId }[] = [
      { label: 'Frequência / Exames', target: 'past-exams' },
      { label: 'Admissão', target: 'entrance-exams' },
      { label: 'Resoluções', target: 'solutions' },
      { label: 'Sebentas', target: 'handouts' },
      { label: 'Recentes', target: 'recent-docs' },
      { label: 'Populares', target: 'popular-docs' },
    ];
    return (
      <div className="p-4 space-y-5">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onSubmit={() => navigate('search-results')}
          onFilterClick={onOpenFilters}
        />

        {/* Hierarchical Organization Preview */}
        <section className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900 dark:text-white">
              Navegação hierárquica
            </span>
            <button
              type="button"
              onClick={() => navigate('universities')}
              className="font-medium text-[#0E4D8B] dark:text-[#66A6E6] cursor-pointer"
            >
              Explorar
            </button>
          </div>
          <div className="space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
            <p className="leading-relaxed">
              <strong className="text-slate-800 dark:text-slate-100">Universitário:</strong>{' '}
              Universidade → Faculdade → Curso → Ano → Semestre → Disciplina → Documento
            </p>
            <p className="leading-relaxed">
              <strong className="text-slate-800 dark:text-slate-100">Pré-Universitário:</strong>{' '}
              Universidade pretendida → Exame de admissão → Disciplina → Ano → Prova
            </p>
          </div>
        </section>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <CategoryChip label="Todos" active />
          {libraryTabs.map((t) => (
            <CategoryChip
              key={t.target}
              label={t.label}
              onClick={() => navigate(t.target)}
            />
          ))}
        </div>

        <section className="space-y-2.5">
          <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
            Acervo disponível ({documents.length})
          </h2>
          <div className="space-y-2.5">
            {documents.map((d) => (
              <DocumentCard
                key={d.id}
                doc={d}
                isFavorite={favoriteIds.includes(d.id)}
                onOpen={() => onOpenDocument(d.id)}
                onToggleFavorite={() => onToggleFavorite(d.id)}
                onOpenOptions={() => onOpenOptions(d.id)}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // 22-27 filtered library collections
  if (
    screen === 'past-exams' ||
    screen === 'entrance-exams' ||
    screen === 'solutions' ||
    screen === 'handouts' ||
    screen === 'recent-docs' ||
    screen === 'popular-docs'
  ) {
    let list = documents;
    let subtitle = '';
    if (screen === 'past-exams') {
      list = documents.filter((d) => d.category === 'Prova Anterior');
      subtitle = 'Provas parcelares, exames finais e recursos de anos anteriores.';
    } else if (screen === 'entrance-exams') {
      list = documents.filter((d) => d.category === 'Exame de Admissão');
      subtitle = 'Provas oficiais de acesso ao ensino superior em Angola.';
    } else if (screen === 'solutions') {
      list = documents.filter((d) => d.category === 'Resolução');
      subtitle = 'Resoluções comentadas passo a passo para apoio ao estudo.';
    } else if (screen === 'handouts') {
      list = documents.filter(
        (d) => d.category === 'Sebenta' || d.category === 'Manual' || d.category === 'Livro'
      );
      subtitle = 'Sebentas, manuais práticos e livros académicos recomendados.';
    } else if (screen === 'recent-docs') {
      list = documents.filter((d) => d.isRecent);
      subtitle = 'Últimos materiais publicados e validados pela curadoria.';
    } else if (screen === 'popular-docs') {
      list = [...documents].sort((a, b) => b.downloads - a.downloads);
      subtitle = 'Documentos com maior número de downloads pelos estudantes.';
    }

    return (
      <div className="p-4 space-y-4">
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {subtitle}
        </p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <CategoryChip label="Todas" active />
          <CategoryChip label="UAN" onClick={() => onOpenFilters()} />
          <CategoryChip label="UCAN" onClick={() => onOpenFilters()} />
          <CategoryChip label="ISPTEC" onClick={() => onOpenFilters()} />
        </div>
        <div className="space-y-2.5">
          {list.map((d) => (
            <DocumentCard
              key={d.id}
              doc={d}
              isFavorite={favoriteIds.includes(d.id)}
              onOpen={() => onOpenDocument(d.id)}
              onToggleFavorite={() => onToggleFavorite(d.id)}
              onOpenOptions={() => onOpenOptions(d.id)}
            />
          ))}
        </div>
      </div>
    );
  }

  // 28. Detalhes do documento
  if (screen === 'document-detail') {
    const related = documents.filter((d) => d.id !== doc.id).slice(0, 2);
    return (
      <div className="p-4 space-y-5 pb-8">
        <div className="flex gap-4">
          <DocumentCoverThumb doc={doc} className="w-24 h-32 shadow-sm" />
          <div className="flex-1 min-w-0 space-y-1.5">
            <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
              {doc.category} · {doc.year}
            </p>
            <h1 className="text-base font-display font-bold text-slate-900 dark:text-white leading-snug">
              {doc.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {doc.universityAcronym} · {doc.subjectName}
            </p>
            <div className="flex items-center gap-2 pt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Star size={13} className="text-amber-500 fill-amber-500" />
                {doc.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{doc.pages} págs.</span>
              <span aria-hidden="true">·</span>
              <span>{doc.fileSize}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <PrimaryButton
            onClick={() => {
              setPdfPageIdx(0);
              navigate('pdf-viewer');
            }}
          >
            Ler documento
          </PrimaryButton>
          <SecondaryButton onClick={() => onToggleDownload(doc.id)}>
            <Download size={15} />
            <span>{isDownloaded ? 'Guardado' : 'Download'}</span>
          </SecondaryButton>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(doc.id)}
            className={`min-h-[44px] rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
              isFav
                ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-[#B45309] dark:text-amber-400'
                : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Bookmark size={14} fill={isFav ? 'currentColor' : 'none'} />
            <span>{isFav ? 'Favorito' : 'Guardar'}</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('Link de partilha copiado (demo).')}
            className="min-h-[44px] rounded-xl border bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 size={14} />
            <span>Partilhar</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('document-options')}
            className="min-h-[44px] rounded-xl border bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <MoreHorizontal size={14} />
            <span>Opções</span>
          </button>
        </div>

        <section className="space-y-1.5">
          <h2 className="text-sm font-display font-semibold">Sobre este material</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {doc.description}
          </p>
        </section>

        <dl className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Faculdade</dt>
            <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">{doc.facultyName}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Curso</dt>
            <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">{doc.courseName}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Publicação</dt>
            <dd className="mt-0.5 font-medium text-slate-900 dark:text-white tabular-nums">{doc.uploadedAt}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Downloads</dt>
            <dd className="mt-0.5 font-medium text-slate-900 dark:text-white tabular-nums">
              {doc.downloads.toLocaleString('pt-PT')}
            </dd>
          </div>
        </dl>

        <PDFPreview
          doc={doc}
          onOpenReader={() => navigate('pdf-viewer')}
          onDownload={() => onToggleDownload(doc.id)}
        />

        <section className="space-y-2.5">
          <h2 className="text-sm font-display font-semibold">Documentos relacionados</h2>
          {related.map((r) => (
            <DocumentCard
              key={r.id}
              doc={r}
              compact
              isFavorite={favoriteIds.includes(r.id)}
              onOpen={() => onOpenDocument(r.id)}
              onToggleFavorite={() => onToggleFavorite(r.id)}
            />
          ))}
        </section>
      </div>
    );
  }

  // 29. Visualizador de PDF profissional
  if (screen === 'pdf-viewer') {
    const pages = doc.pdfPages.length ? doc.pdfPages : [{ number: 1, heading: doc.title, sections: [] }];
    const currentIdx = Math.min(pdfPageIdx, pages.length - 1);
    const activePage = pages[currentIdx];
    const marks = bookmarkedPages[doc.id] || [];
    const isBookmarked = marks.includes(activePage.number);

    const highlightText = (text: string) => {
      if (!pdfSearchTerm.trim()) return text;
      const idx = text.toLowerCase().indexOf(pdfSearchTerm.toLowerCase());
      if (idx === -1) return text;
      return (
        <>
          {text.slice(0, idx)}
          <mark className="bg-amber-200 dark:bg-amber-700/60 text-slate-900 dark:text-white px-0.5 rounded">
            {text.slice(idx, idx + pdfSearchTerm.length)}
          </mark>
          {text.slice(idx + pdfSearchTerm.length)}
        </>
      );
    };

    return (
      <div className="min-h-full flex flex-col bg-[#ECEFF3] dark:bg-[#080D14]">
        {/* Discreet Document Info Bar */}
        <div className="px-3.5 py-2.5 bg-white dark:bg-[#111A26] border-b border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {doc.shortTitle}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {doc.universityAcronym} · {doc.subjectName} · {doc.year}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setPdfSearchOpen(!pdfSearchOpen)}
                aria-label="Pesquisar no documento"
                className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Search size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleBookmarkPage(doc.id, activePage.number);
                  showToast(
                    isBookmarked
                      ? `Marcador removido da página ${activePage.number}`
                      : `Página ${activePage.number} marcada`
                  );
                }}
                aria-label="Marcar página"
                className={`min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center cursor-pointer ${
                  isBookmarked
                    ? 'text-[#B45309] dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={() => navigate('document-options')}
                aria-label="Mais opções"
                className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <MoreHorizontal size={16} />
              </button>
            </div>
          </div>

          {pdfSearchOpen && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={pdfSearchTerm}
                onChange={(e) => setPdfSearchTerm(e.target.value)}
                placeholder="Procurar nesta página (ex.: limite, CRA)..."
                className="flex-1 h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B]"
              />
              <button
                type="button"
                onClick={() => {
                  setPdfSearchTerm('');
                  setPdfSearchOpen(false);
                }}
                className="p-1.5 text-slate-500 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
          )}
        </div>

        {/* Reading Canvas */}
        <div className="flex-1 p-3.5 overflow-auto subtle-scroll">
          <div
            className="mx-auto bg-white dark:bg-[#141E2B] text-slate-900 dark:text-slate-100 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700/80 p-5 min-h-[390px] flex flex-col justify-between transition-transform origin-top"
            style={{ fontSize: `${(pdfZoom / 100) * 13}px` }}
          >
            <div className="space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-700 pb-3 flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                <span>{doc.universityAcronym} · {doc.facultyName}</span>
                <span>{doc.year}</span>
              </div>

              <div>
                <p className="text-[10px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
                  {doc.category} · Conteúdo demonstrativo
                </p>
                <h2 className="mt-1 font-display font-bold text-[1.15em] leading-snug">
                  {highlightText(activePage.heading)}
                </h2>
              </div>

              <div className="space-y-4">
                {activePage.sections.map((sec, i) => (
                  <div key={i} className="space-y-1.5">
                    <h3 className="font-semibold text-[0.95em] text-slate-900 dark:text-slate-100">
                      {highlightText(sec.title)}
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-[0.9em]">
                      {highlightText(sec.content)}
                    </p>
                    {sec.formula && (
                      <div className="mt-2 py-2.5 px-3 rounded-md bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 font-mono text-[0.88em] text-[#0E4D8B] dark:text-[#7EB6EE]">
                        {sec.formula}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>{doc.shortTitle}</span>
              <span>Página {activePage.number} de {pages.length}</span>
            </div>
          </div>
        </div>

        {/* Bottom Discreet PDF Toolbar */}
        <div className="px-3 py-2 bg-white dark:bg-[#111A26] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setPdfPageIdx(Math.max(0, currentIdx - 1))}
              aria-label="Página anterior"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 px-1">
              {currentIdx + 1}/{pages.length}
            </span>
            <button
              type="button"
              disabled={currentIdx >= pages.length - 1}
              onClick={() => setPdfPageIdx(Math.min(pages.length - 1, currentIdx + 1))}
              aria-label="Próxima página"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPdfZoom((z) => Math.max(80, z - 10))}
              aria-label="Diminuir zoom"
              className="min-h-[36px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Minus size={15} />
            </button>
            <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 w-9 text-center">
              {pdfZoom}%
            </span>
            <button
              type="button"
              onClick={() => setPdfZoom((z) => Math.min(130, z + 10))}
              aria-label="Aumentar zoom"
              className="min-h-[36px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus size={15} />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleFavorite(doc.id)}
              aria-label="Favoritar"
              className={`min-h-[36px] min-w-[34px] flex items-center justify-center rounded-lg cursor-pointer ${
                isFav ? 'text-[#B45309] dark:text-amber-400' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Star size={16} fill={isFav ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => onToggleDownload(doc.id)}
              aria-label="Descarregar PDF"
              className="min-h-[36px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download size={16} />
            </button>
            <button
              type="button"
              onClick={() => showToast('Ligação do documento copiada (demo).')}
              aria-label="Partilhar"
              className="min-h-[36px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 30. Menu de opções do documento
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
        <DocumentCoverThumb doc={doc} className="w-12 h-16" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            {doc.title}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {doc.universityAcronym} · {doc.pages} páginas · {doc.fileSize}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        {[
          {
            label: isFav ? 'Remover dos favoritos' : 'Guardar nos favoritos',
            icon: <Bookmark size={17} />,
            action: () => {
              onToggleFavorite(doc.id);
              navigate('document-detail');
            },
          },
          {
            label: isDownloaded ? 'Remover download offline' : 'Descarregar para offline',
            icon: <Download size={17} />,
            action: () => {
              onToggleDownload(doc.id);
              navigate('document-detail');
            },
          },
          {
            label: 'Adicionar a uma lista de estudo',
            icon: <FolderPlus size={17} />,
            action: () => {
              showToast('Adicionado a "Preparação Admissão 2025".');
              navigate('study-lists');
            },
          },
          {
            label: 'Partilhar ligação',
            icon: <Share2 size={17} />,
            action: () => {
              showToast('Link copiado para a área de transferência (demo).');
              navigate('document-detail');
            },
          },
          {
            label: 'Reportar erro no documento',
            icon: <Flag size={17} />,
            danger: true,
            action: () => {
              showToast('Reporte enviado para moderação (demo).');
              navigate('document-detail');
            },
          },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.action}
            className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer ${
              item.danger
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-800 dark:text-slate-200'
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <SecondaryButton fullWidth onClick={() => navigate('document-detail')}>
        Fechar menu
      </SecondaryButton>
    </div>
  );
}
