import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AdminScreenId, MobileScreenId } from '../../data/types';
import {
  ADMIN_SCREENS_INVENTORY,
  MOBILE_SCREENS_INVENTORY,
} from '../../data/mockData';

interface DocumentationViewProps {
  onOpenMobileScreen: (screen: MobileScreenId) => void;
  onOpenAdminScreen: (screen: AdminScreenId) => void;
}

export function DocumentationView({
  onOpenMobileScreen,
  onOpenAdminScreen,
}: DocumentationViewProps) {
  const [filter, setFilter] = useState('');
  const q = filter.toLowerCase();

  const filteredMobile = MOBILE_SCREENS_INVENTORY.filter(
    (s) => !q || s.title.toLowerCase().includes(q) || s.group.toLowerCase().includes(q)
  );
  const filteredAdmin = ADMIN_SCREENS_INVENTORY.filter(
    (s) => !q || s.title.toLowerCase().includes(q) || s.section.toLowerCase().includes(q)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8 space-y-10">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            Inventário e arquitetura
          </p>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Documentação das telas e componentes
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Catálogo completo das {MOBILE_SCREENS_INVENTORY.length} telas da aplicação mobile e das {ADMIN_SCREENS_INVENTORY.length} telas do painel administrativo web. Todos os itens são clicáveis e abrem diretamente o respetivo ecrã interativo.
          </p>
        </div>

        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Pesquisar ecrã no inventário..."
          className="h-10 w-full sm:w-64 px-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#0E4D8B]"
        />
      </section>

      {/* Mobile Inventory */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Aplicação mobile ({filteredMobile.length} / {MOBILE_SCREENS_INVENTORY.length})
          </h2>
          <span className="text-xs text-slate-500">Smartphones & Tablets</span>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-medium w-12">N.º</th>
                <th className="py-3 px-4 font-medium">Módulo</th>
                <th className="py-3 px-4 font-medium">Ecrã</th>
                <th className="py-3 px-4 font-medium">Objetivo</th>
                <th className="py-3 px-4 font-medium text-right">Abrir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredMobile.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                    {String(item.index).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.group}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {item.title}
                  </td>
                  <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">
                    {item.description}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenMobileScreen(item.id)}
                      className="inline-flex items-center gap-1 text-[#0E4D8B] dark:text-[#66A6E6] font-medium hover:underline cursor-pointer"
                    >
                      <span>Ver</span>
                      <ArrowUpRight size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Admin Inventory */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Painel administrativo web ({filteredAdmin.length} / {ADMIN_SCREENS_INVENTORY.length})
          </h2>
          <span className="text-xs text-slate-500">Desktop & Tablets</span>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-medium w-12">N.º</th>
                <th className="py-3 px-4 font-medium">Secção</th>
                <th className="py-3 px-4 font-medium">Ecrã</th>
                <th className="py-3 px-4 font-medium text-right">Abrir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAdmin.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                    {String(item.index).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {item.section}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">
                    {item.title}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenAdminScreen(item.id)}
                      className="inline-flex items-center gap-1 text-[#0E4D8B] dark:text-[#66A6E6] font-medium hover:underline cursor-pointer"
                    >
                      <span>Ver</span>
                      <ArrowUpRight size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
