import React from 'react';

export type PageShellProps = {
  title: string;
  intro?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

export function PageShell({ title, intro, actions, children }: PageShellProps) {
  return (
    <main
      id="main-content"
      className="bg-white min-h-[70vh]"
      style={{
        paddingLeft: '3.2vw',
        paddingRight: '3.2vw',
        paddingTop: '3rem',
      }}
    >
      <header
        className="max-w-[1400px] mx-auto w-full"
        style={{
          marginBottom: '2.5rem',
        }}
      >
        <h1
          className="uppercase m-0 leading-tight"
          style={{
            fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
            fontWeight: 400,
            color: '#8f0a0a',
            fontSize: 'clamp(2rem, 3.6vw, 3.5rem)',
          }}
        >
          {title}
        </h1>
        {intro && (
          <div className="mt-3 text-[17px] text-[#444] leading-relaxed max-w-[70ch]">
            {typeof intro === 'string' ? <p className="m-0">{intro}</p> : intro}
          </div>
        )}
        {actions && <div className="mt-5 flex items-center gap-4">{actions}</div>}
      </header>

      <div
        className="max-w-[1400px] mx-auto w-full bg-white"
        style={{
          paddingBottom: '6rem',
        }}
      >
        {children}
      </div>
    </main>
  );
}
