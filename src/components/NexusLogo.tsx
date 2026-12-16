import React from 'react';

export interface NexusLogoProps {
  variant?: 'icon' | 'full' | 'banner';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
  onClick?: () => void;
}

export const NexusLogo: React.FC<NexusLogoProps> = ({
  variant = 'full',
  size = 'md',
  showBadge = true,
  theme = 'light',
  className = '',
  onClick,
}) => {
  const sizeMap = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const logoIcon = (
    <img src="/nexus.svg" width="44" height="44"
      className={sizeMap[size]+' nx-mark shrink-0'}
      alt={variant==='icon'?'Nexus Clínico':''}/>
  );

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center ${className}`} onClick={onClick}>
        {logoIcon}
      </div>
    );
  }

  const isLight = theme === 'light';

  const titleBlock = (
    <div className="flex flex-col min-w-0">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <span
          className={`nx-wordmark leading-none truncate ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          Nexus{' '}
          <span className={isLight ? 'text-teal-700' : 'text-teal-300'}>
            Clínico
          </span>
        </span>
        {showBadge && (
          <span
            className={`hidden xl:inline-block tabular-nums text-xs font-medium tracking-wide px-1.5 py-0.2 rounded shrink-0 ${
              isLight
                ? 'bg-slate-100 text-slate-600 border border-slate-200/70'
                : 'bg-teal-900/60 text-teal-200 border border-teal-700/60'
            }`}
          >
            APS
          </span>
        )}
      </div>
      <span
        className={`hidden sm:inline font-sans text-xs font-normal truncate mt-0.5 ${
          isLight ? 'text-slate-500' : 'text-slate-300'
        }`}
      >
        Apoio à decisão clínica
      </span>
    </div>
  );

  if (onClick) {
    return (
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onClick();
        }}
        className={`flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0 min-w-0 ${className}`}
        aria-label="Nexus Clínico, página inicial"
      >
        {logoIcon}
        {titleBlock}
      </a>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 group shrink-0 min-w-0 ${className}`}>
      {logoIcon}
      {titleBlock}
    </div>
  );
};
