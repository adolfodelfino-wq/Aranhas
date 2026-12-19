import React from 'react';
import { AboutModalTab } from './AboutModal';

interface FooterProps {
  onOpenAboutWithTab: (tab: AboutModalTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAboutWithTab }) => {
  return (
    <footer className="nx-footer min-h-[56px]  py-2 sm:py-0 bg-white border-t border-slate-200/80 px-4 sm:px-8 flex flex-col lg:flex-row items-center justify-between gap-2.5 font-sans text-xs shrink-0 z-20 w-full min-w-0">
      {/* Lado Esquerdo: Links Institucionais com tipografia e cores uniformes */}
      <div className="flex items-center gap-4 sm:gap-6 text-slate-500">
        <a href="/editorial/" target="_blank" rel="noopener noreferrer" className="font-medium">Editorial ↗</a>
        <button
          type="button"
          onClick={() => onOpenAboutWithTab('sobre')}
          className="text-slate-500 hover:text-slate-800 transition-colors font-medium cursor-pointer"
        >
          Sobre o Nexus
        </button>

        <button
          type="button"
          onClick={() => onOpenAboutWithTab('evidencias')}
          className="text-slate-500 hover:text-slate-800 transition-colors font-medium cursor-pointer"
        >
          Evidências
        </button>

        <button
          type="button"
          onClick={() => onOpenAboutWithTab('desenvolvedor')}
          className="text-slate-500 hover:text-slate-800 transition-colors font-medium cursor-pointer"
        >
          Desenvolvedor
        </button>
      </div>

      {/* Lado Direito: Versão e Autoria */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-slate-600 text-xs">
        <img src="/nexus.svg" alt="" width="26" height="26"/><span className="nx-footer-brand">Nexus Clínico</span>
        <span className="text-slate-300">·</span>
        <span className="text-center">Adolfo Aranha · MÉDICO · <span className="whitespace-nowrap">CRM/RS 60026</span></span>
      </div>
    </footer>
  );
};
