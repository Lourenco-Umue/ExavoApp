import React, { useState } from 'react';
import { Download, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark';
import {
  CategoryChip,
  EmptyState,
  ErrorState,
  InputField,
  LoadingState,
  PrimaryButton,
  SearchBar,
  SecondaryButton,
  StatisticsCard,
} from '../ui/ReusableKit';

interface DesignSystemViewProps {
  brandName: string;
  setBrandName: (name: string) => void;
  showToast: (msg: string) => void;
}

export function DesignSystemView({
  brandName,
  setBrandName,
  showToast,
}: DesignSystemViewProps) {
  const [sampleSearch, setSampleSearch] = useState('');
  const [showBgLayer, setShowBgLayer] = useState(true);
  const [showBookLayer, setShowBookLayer] = useState(true);
  const [showArcLayer, setShowArcLayer] = useState(true);
  const [showTextLayer, setShowTextLayer] = useState(true);
  const [svgPrimary, setSvgPrimary] = useState('#0E4D8B');
  const [svgAccent, setSvgAccent] = useState('#D97706');
  const [svgSubtitle, setSvgSubtitle] = useState('Biblioteca Académica de Angola');

  const colorTokens = [
    { name: 'Azul Atlântico (Primária)', hex: '#0E4D8B', usage: 'CTAs principais, links ativos e destaque' },
    { name: 'Azul Claro (Dark Accent)', hex: '#4A90D9', usage: 'Acentos com contraste AA no modo escuro' },
    { name: 'Âmbar Solar (Secundária)', hex: '#D97706', usage: 'Favoritos, marcadores e detalhes editoriais' },
    { name: 'Fundo Claro (60%)', hex: '#F7F9FB', usage: 'Tela base neutra e áreas de leitura' },
    { name: 'Fundo Escuro (60%)', hex: '#0B111A', usage: 'Canvas noturno para conforto ocular' },
    { name: 'Verde Aprovado', hex: '#15803D', usage: 'Estado aprovado / ativo (sempre com texto)' },
    { name: 'Vermelho Alerta', hex: '#B91C1C', usage: 'Erros, denúncias e ações destrutivas' },
  ];

  const exportSvg = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="160" viewBox="0 0 520 160">
${showBgLayer ? `  <rect width="520" height="160" rx="20" fill="${svgPrimary}" fill-opacity="0.08"/>` : ''}
  <g transform="translate(36, 40)">
${showBookLayer ? `    <rect width="80" height="80" rx="18" fill="${svgPrimary}"/>
    <path d="M20 27C28 24 36 25 40 30C44 25 52 24 60 27V56C52 53 44 54 40 59C36 54 28 53 20 56V27Z" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 30V59" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>` : ''}
${showArcLayer ? `    <path d="M31 22C33.5 17 36.8 14.5 40 14.5C43.2 14.5 46.5 17 49 22" fill="none" stroke="${svgAccent}" stroke-width="4" stroke-linecap="round"/>` : ''}
  </g>
${showTextLayer ? `  <text x="140" y="76" font-family="Plus Jakarta Sans, sans-serif" font-size="36" font-weight="700" fill="${svgPrimary}">${brandName}</text>
  <text x="140" y="106" font-family="Public Sans, sans-serif" font-size="16" fill="#475569">${svgSubtitle}</text>` : ''}
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brandName.toLowerCase().replace(/\s+/g, '-')}-identidade.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Logótipo SVG exportado.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8 space-y-12">
      {/* Intro */}
      <section className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
          Sistema visual · v1.0 Prototipagem
        </p>
        <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          Identidade visual e Design System
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Sistema minimalista e acessível desenhado para longa leitura em smartphones e desktops. Segue a regra de cores 60-30-10, tipografia tabular em métricas e alvos táteis mínimos de 44px.
        </p>
      </section>

      {/* Editable Brand Identity SVG Studio (Local Client-Side Layers) */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 items-start">
        <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Pré-visualização da marca provisória
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowBgLayer(true);
                setShowBookLayer(true);
                setShowArcLayer(true);
                setShowTextLayer(true);
                setSvgPrimary('#0E4D8B');
                setSvgAccent('#D97706');
                setBrandName('EXAVO');
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Repor</span>
            </button>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 flex items-center justify-center bg-[#FAFBFD] dark:bg-[#0B111A]">
            <svg viewBox="0 0 520 160" className="w-full max-w-[460px] h-auto">
              {showBgLayer && (
                <rect width="520" height="160" rx="20" fill={svgPrimary} fillOpacity="0.08" />
              )}
              <g transform="translate(36, 40)">
                {showBookLayer && (
                  <>
                    <rect width="80" height="80" rx="18" fill={svgPrimary} />
                    <path
                      d="M20 27C28 24 36 25 40 30C44 25 52 24 60 27V56C52 53 44 54 40 59C36 54 28 53 20 56V27Z"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="4"
                      strokeLinejoin="round"
                    />
                    <path d="M40 30V59" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                  </>
                )}
                {showArcLayer && (
                  <path
                    d="M31 22C33.5 17 36.8 14.5 40 14.5C43.2 14.5 46.5 17 49 22"
                    fill="none"
                    stroke={svgAccent}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                )}
              </g>
              {showTextLayer && (
                <>
                  <text
                    x="140"
                    y="76"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="36"
                    fontWeight="700"
                    fill={svgPrimary}
                  >
                    {brandName || 'EXAVO'}
                  </text>
                  <text
                    x="140"
                    y="106"
                    fontFamily="Public Sans, sans-serif"
                    fontSize="16"
                    fill="#64748B"
                  >
                    {svgSubtitle}
                  </text>
                </>
              )}
            </svg>
          </div>

          <PrimaryButton onClick={exportSvg}>
            <Download size={15} />
            <span>Exportar marca em .SVG</span>
          </PrimaryButton>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
            Camadas e texto editáveis
          </h3>

          <InputField
            label="Nome provisório (atualiza todo o protótipo)"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
          />
          <InputField
            label="Subtítulo institucional"
            value={svgSubtitle}
            onChange={(e) => setSvgSubtitle(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Cor principal</span>
              <input
                type="color"
                value={svgPrimary}
                onChange={(e) => setSvgPrimary(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Acento solar</span>
              <input
                type="color"
                value={svgAccent}
                onChange={(e) => setSvgAccent(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent"
              />
            </label>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-1">
            {[
              { label: 'Fundo geométrico', on: showBgLayer, toggle: () => setShowBgLayer(!showBgLayer) },
              { label: 'Símbolo do livro', on: showBookLayer, toggle: () => setShowBookLayer(!showBookLayer) },
              { label: 'Arco de horizonte', on: showArcLayer, toggle: () => setShowArcLayer(!showArcLayer) },
              { label: 'Tipografia e nome', on: showTextLayer, toggle: () => setShowTextLayer(!showTextLayer) },
            ].map((layer) => (
              <button
                key={layer.label}
                type="button"
                onClick={layer.toggle}
                className="w-full flex items-center justify-between py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <span>{layer.label}</span>
                {layer.on ? (
                  <Eye size={15} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
                ) : (
                  <EyeOff size={15} className="text-slate-400" />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Color Palette */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Paleta de cores
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {colorTokens.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(c.hex);
                showToast(`Cor ${c.hex} copiada.`);
              }}
              className="rounded-xl overflow-hidden bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-left cursor-pointer hover:border-[#0E4D8B]"
            >
              <div className="h-20 w-full" style={{ backgroundColor: c.hex }} />
              <div className="p-3.5 space-y-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{c.name}</p>
                <p className="text-[11px] font-mono text-slate-500">{c.hex}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{c.usage}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Typography Scale */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Tipografia
        </h2>
        <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {[
            { label: 'Display / Hero', meta: 'Plus Jakarta Sans · 32px / 700', sample: 'Conhecimento académico angolano', cls: 'text-3xl font-display font-bold' },
            { label: 'Título de Secção', meta: 'Plus Jakarta Sans · 20px / 600', sample: 'Exames de admissão resolvidos', cls: 'text-xl font-display font-semibold' },
            { label: 'Corpo de Leitura', meta: 'Public Sans · 15px / 400 · LH 1.6', sample: 'Reúne provas anteriores, sebentas e resoluções das universidades de Angola.', cls: 'text-[15px] leading-relaxed' },
            { label: 'Dados e Métricas', meta: 'IBM Plex Mono · Tabular Nums', sample: '14,5 / 20 · 4.820 downloads · 09:41', cls: 'text-sm font-mono tabular-nums text-[#0E4D8B] dark:text-[#66A6E6]' },
          ].map((t) => (
            <div key={t.label} className="p-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8">
              <div className="w-52 shrink-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{t.label}</p>
                <p className="text-[11px] text-slate-500 font-mono">{t.meta}</p>
              </div>
              <p className={t.cls}>{t.sample}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reusable Components Gallery */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Componentes reutilizáveis
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold">Botões e filtros interativos</h3>
            <div className="flex flex-wrap gap-2.5">
              <PrimaryButton onClick={() => showToast('Botão primário clicado')}>Primário</PrimaryButton>
              <SecondaryButton onClick={() => showToast('Botão secundário clicado')}>Secundário</SecondaryButton>
            </div>
            <div className="flex flex-wrap gap-2">
              <CategoryChip label="Todas" active />
              <CategoryChip label="Admissão" />
              <CategoryChip label="Provas" />
              <CategoryChip label="Sebentas" />
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold">Pesquisa e marca compacta</h3>
            <SearchBar value={sampleSearch} onChange={setSampleSearch} onFilterClick={() => showToast('Filtro acionado')} />
            <div className="flex items-center gap-3 pt-1">
              <BrandMark size={28} primaryColor="#0E4D8B" accentColor="#D97706" />
              <span className="text-sm font-display font-bold">{brandName}</span>
            </div>
          </div>

          <StatisticsCard label="Exemplo de KPI" value="4.820" detail="Downloads no semestre (tabular-nums)" />
          <EmptyState title="Estado vazio" description="Exibido quando não há resultados ou favoritos guardados." />
          <LoadingState message="Esqueleto de carregamento" />
          <ErrorState title="Estado de erro" description="Orientação clara com ação para tentar novamente." />
        </div>
      </section>
    </div>
  );
}
