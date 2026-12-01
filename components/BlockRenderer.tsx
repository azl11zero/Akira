/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { sanitizeRichText } from '@/lib/sanitize';
import { PageBlock } from '@/types';

interface BlockRendererProps {
  blocks: PageBlock[];
}

export default function BlockRenderer({ blocks }: BlockRendererProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="space-y-10">
      {blocks.map((block) => {
        switch (block.type) {
          case 'heading': {
            const HeadingTag = `h${block.level || 2}` as keyof React.JSX.IntrinsicElements;
            const sizeClass =
              block.level === 1
                ? 'text-3xl md:text-4xl'
                : block.level === 2
                ? 'text-2xl md:text-3xl'
                : block.level === 3
                ? 'text-xl md:text-2xl'
                : 'text-lg md:text-xl';

            return (
              <HeadingTag
                key={block.id}
                className={`font-display font-normal ${sizeClass} text-ink tracking-tight mt-6 mb-3`}
              >
                {block.text}
              </HeadingTag>
            );
          }

          case 'text': {
            const safeHtml = sanitizeRichText(block.content);
            return (
              <div
                key={block.id}
                className="font-body text-base md:text-lg leading-relaxed text-ink/80 prose prose-neutral max-w-none space-y-4"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />
            );
          }

          case 'image': {
            return (
              <figure key={block.id} className="my-8">
                <img
                  src={block.url}
                  alt={block.alt || 'Akira Cozer documentation visual'}
                  className="w-full max-h-[600px] object-cover border border-black/10 rounded-sm"
                  loading="lazy"
                />
                {block.caption && (
                  <figcaption className="text-xs text-ink/60 mt-2 text-center italic font-body">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          case 'quote': {
            return (
              <blockquote
                key={block.id}
                className="border-l-4 border-brand-red pl-6 py-2 my-8 bg-black/5 italic"
              >
                <p className="font-display text-xl text-ink leading-snug">
                  &ldquo;{block.text}&rdquo;
                </p>
                {block.author && (
                  <cite className="block text-xs font-body font-bold uppercase tracking-wider text-ink/60 not-italic mt-2">
                    &mdash; {block.author}
                  </cite>
                )}
              </blockquote>
            );
          }

          case 'gallery': {
            return (
              <div key={block.id} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 my-8">
                {block.images.map((img, idx) => (
                  <figure key={idx} className="group relative overflow-hidden bg-black/10">
                    <img
                      src={img.url}
                      alt={img.alt || `Gallery item ${idx + 1}`}
                      className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    {img.caption && (
                      <figcaption className="p-2 text-[11px] text-ink/70 bg-white/90">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
