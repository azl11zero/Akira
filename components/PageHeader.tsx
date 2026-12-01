import React from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  titleColor?: 'red' | 'ink';
  description?: string;
  children?: React.ReactNode;
}

export default function PageHeader({
  eyebrow,
  title,
  titleColor = 'ink',
  description,
  children,
}: PageHeaderProps) {
  return (
    <div className="mb-12 lg:mb-16">
      {eyebrow && (
        <div className="inline-flex items-center gap-2 mb-3">
          <span className="inline-block px-2.5 py-0.5 bg-[#8f0a0a] text-white text-[11px] font-bold uppercase tracking-widest transform -skew-x-12">
            <span className="inline-block transform skew-x-12">{eyebrow}</span>
          </span>
        </div>
      )}
      <h1
        className={`font-display text-4xl lg:text-6xl tracking-tight mb-4 ${
          titleColor === 'red' ? 'text-brand-red text-[#8f0a0a]' : 'text-ink'
        }`}
      >
        {title}
      </h1>
      {description && (
        <p className="text-ink-secondary text-[17px] lg:text-[18px] leading-relaxed max-w-[70ch]">
          {description}
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
