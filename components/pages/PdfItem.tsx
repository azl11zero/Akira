import React from 'react';
import type { PageItem } from '@/lib/page-items';

function formatPdfSize(bytes?: number): string {
  if (!bytes) return 'PDF, 2.4 MB';
  const mb = bytes / (1024 * 1024);
  return `PDF, ${mb.toFixed(1)} MB`;
}

export function PdfItem({ item }: { item: PageItem }) {
  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 transition-opacity duration-150 hover:opacity-80 motion-reduce:transition-none"
      style={{
        borderBottom: '1px solid #e4dedc',
      }}
    >
      <div>
        <h3
          className="m-0 text-ink leading-snug"
          style={{
            fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
            fontWeight: 400,
            fontSize: '22px',
          }}
        >
          {item.title}
        </h3>
        <span className="text-[14px] text-[#767676] block mt-1">
          {formatPdfSize(item.sizeBytes)}
        </span>
      </div>
      <div className="flex items-center gap-6 text-[15px] font-medium shrink-0">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ink underline hover:text-[#8f0a0a] transition-opacity duration-150 hover:opacity-75 motion-reduce:transition-none"
        >
          View
        </a>
        <a
          href={item.url}
          download={item.title || true}
          className="text-ink underline hover:text-[#8f0a0a] transition-opacity duration-150 hover:opacity-75 motion-reduce:transition-none"
        >
          Download
        </a>
      </div>
    </div>
  );
}
