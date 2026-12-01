/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import { savePageAction, revertPageVersionAction, uploadMediaAction } from '@/app/actions/admin';
import { ContentBlock, PageBlock, PageVersion } from '@/types';
import BlockRenderer from '@/components/BlockRenderer';

interface AdminPagesEditorProps {
  initialPages: Record<string, ContentBlock>;
  initialVersions: Record<string, PageVersion[]>;
}

const PAGE_DEFINITIONS = [
  { key: 'about', label: 'About Akira Cozer' },
  { key: 'terms', label: 'Terms of Service' },
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'refunds', label: 'Refund Policy (Shop Gated)' },
  { key: 'license', label: 'Pattern License (Shop Gated)' },
] as const;

export default function AdminPagesEditor({ initialPages, initialVersions }: AdminPagesEditorProps) {
  const [activeKey, setActiveKey] = useState<string>('about');
  const [pages, setPages] = useState<Record<string, ContentBlock>>(initialPages);
  const [versions, setVersions] = useState<Record<string, PageVersion[]>>(initialVersions);

  // Form state
  const currentPage = pages[activeKey] || {
    key: activeKey,
    title: PAGE_DEFINITIONS.find((p) => p.key === activeKey)?.label || '',
    body: '[]',
    published: false,
    seoTitle: '',
    seoDescription: '',
  };

  const [title, setTitle] = useState(currentPage.title || '');
  const [published, setPublished] = useState(currentPage.published);
  const [seoTitle, setSeoTitle] = useState(currentPage.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(currentPage.seoDescription || '');

  // Parse blocks
  const parseBlocks = (jsonStr?: string | null): PageBlock[] => {
    if (!jsonStr) return [];
    try {
      const parsed = JSON.parse(jsonStr);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const [blocks, setBlocks] = useState<PageBlock[]>(parseBlocks(currentPage.body));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Switch page tab
  const handleSelectPage = (key: string) => {
    setActiveKey(key);
    setStatusMessage(null);
    setErrorMessage(null);
    const target = pages[key] || {
      key,
      title: PAGE_DEFINITIONS.find((p) => p.key === key)?.label || '',
      body: '[]',
      published: false,
      seoTitle: '',
      seoDescription: '',
    };
    setTitle(target.title || '');
    setPublished(target.published);
    setSeoTitle(target.seoTitle || '');
    setSeoDescription(target.seoDescription || '');
    setBlocks(parseBlocks(target.body));
  };

  // Add block
  const handleAddBlock = (type: PageBlock['type']) => {
    const id = `blk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    let newBlock: PageBlock;

    switch (type) {
      case 'heading':
        newBlock = { id, type: 'heading', level: 2, text: 'New Section Heading' };
        break;
      case 'text':
        newBlock = { id, type: 'text', content: '<p>Write your detailed documentation or policy text here...</p>' };
        break;
      case 'image':
        newBlock = { id, type: 'image', url: '', alt: 'Image alt text', caption: '' };
        break;
      case 'quote':
        newBlock = { id, type: 'quote', text: 'Notable artisan quote or philosophy statement.', author: 'Akira Cozer' };
        break;
      case 'gallery':
        newBlock = { id, type: 'gallery', images: [] };
        break;
    }

    setBlocks([...blocks, newBlock]);
  };

  // Update block
  const handleUpdateBlock = (id: string, updates: Partial<PageBlock>) => {
    setBlocks(blocks.map((b) => (b.id === id ? ({ ...b, ...updates } as PageBlock) : b)));
  };

  // Delete block
  const handleDeleteBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
  };

  // Move block up/down
  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    setBlocks(next);
  };

  // Handle media upload for block image
  const handleBlockImageUpload = async (blockId: string, file: File, altText: string) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('alt', altText || 'Page content visual');
      const res = await uploadMediaAction(fd);
      if (res.success && res.media) {
        handleUpdateBlock(blockId, { url: res.media.url, alt: res.media.alt || altText });
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to upload image.');
    }
  };

  // Save Page
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const res = await savePageAction({
        key: activeKey,
        title: title.trim(),
        blocks,
        published,
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
      });

      if (res.success && res.page) {
        const updated = {
          ...res.page,
          body: JSON.stringify(blocks),
        };
        setPages({ ...pages, [activeKey]: updated as ContentBlock });
        setStatusMessage(`Page '${title}' saved successfully. Version snapshot preserved.`);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save page.');
    } finally {
      setIsSaving(false);
    }
  };

  // Revert to Version
  const handleRevert = async (versionId: string) => {
    if (!confirm('Revert page to this version snapshot? Current state will be archived.')) return;
    try {
      const res = await revertPageVersionAction(versionId);
      if (res.success && res.page) {
        const restored = res.page;
        setTitle(restored.title || '');
        setSeoTitle(restored.seoTitle || '');
        setSeoDescription(restored.seoDescription || '');
        setBlocks(parseBlocks(restored.body));
        setPages({ ...pages, [activeKey]: restored as ContentBlock });
        setStatusMessage('Page reverted successfully.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to revert page version.');
    }
  };

  const activeVersions = versions[activeKey] || [];

  return (
    <div className="space-y-8">
      {errorMessage && (
        <div className="p-4 bg-red-950/60 border-2 border-red-500 text-red-200 text-xs font-semibold">
          {errorMessage}
        </div>
      )}
      {statusMessage && (
        <div className="p-4 bg-green-950/60 border-2 border-green-500 text-green-200 text-xs font-semibold">
          {statusMessage}
        </div>
      )}

      {/* Page Select Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-white/10">
        {PAGE_DEFINITIONS.map((p) => {
          const isSelected = activeKey === p.key;
          const pageData = pages[p.key];
          const isPub = pageData?.published;

          return (
            <button
              key={p.key}
              type="button"
              onClick={() => handleSelectPage(p.key)}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 shrink-0 ${
                isSelected
                  ? 'bg-brand-red text-white'
                  : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{p.label}</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isPub ? 'bg-green-400' : 'bg-yellow-400'
                }`}
                title={isPub ? 'Published' : 'Draft'}
              />
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor Form */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6 bg-[#1a1a1a] p-6 border-2 border-white/10">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-red">
                Route: /{activeKey}
              </span>
              <h2 className="font-display text-2xl text-white mt-1">
                Edit {PAGE_DEFINITIONS.find((p) => p.key === activeKey)?.label}
              </h2>
            </div>
            <label className="flex items-center gap-2 cursor-pointer bg-black/40 px-3 py-1.5 border border-white/20">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 accent-brand-red"
              />
              <span className={`text-xs font-bold uppercase ${published ? 'text-green-400' : 'text-yellow-400'}`}>
                {published ? 'Status: Published' : 'Status: Draft (404)'}
              </span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">
              Page Title (H1 Display)
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          {/* SEO Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-black/30 border border-white/10">
            <div>
              <label className="block text-[11px] font-bold uppercase text-white/70 mb-1">
                SEO Title Override
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Defaults to Page Title | Akira Cozer"
                className="w-full h-8 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-white/70 mb-1">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Brief summary for search engines"
                className="w-full h-8 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
              />
            </div>
          </div>

          {/* Blocks Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-white/70">
                Content Blocks ({blocks.length})
              </span>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => handleAddBlock('heading')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase"
                >
                  + Heading
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBlock('text')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase"
                >
                  + Text
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBlock('image')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase"
                >
                  + Image
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBlock('quote')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase"
                >
                  + Quote
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBlock('gallery')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase"
                >
                  + Gallery
                </button>
              </div>
            </div>

            {blocks.length === 0 ? (
              <div className="p-8 text-center bg-black/30 border border-white/10 text-white/50 text-xs">
                Zero content blocks. An empty page returns 404 on the public site until blocks are added and published.
              </div>
            ) : (
              <div className="space-y-3">
                {blocks.map((block, idx) => (
                  <div
                    key={block.id}
                    className="p-4 bg-black/40 border border-white/20 space-y-3 relative group"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-brand-red text-white text-[9px] font-bold uppercase rounded">
                          {block.type}
                        </span>
                        <span className="text-[10px] text-white/50 font-mono">#{idx + 1}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveBlock(idx, 'up')}
                          className="w-6 h-6 flex items-center justify-center bg-white/5 hover:bg-white/15 disabled:opacity-20 text-white text-xs"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === blocks.length - 1}
                          onClick={() => handleMoveBlock(idx, 'down')}
                          className="w-6 h-6 flex items-center justify-center bg-white/5 hover:bg-white/15 disabled:opacity-20 text-white text-xs"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBlock(block.id)}
                          className="px-2 py-0.5 bg-red-950 text-red-200 border border-red-800 text-[10px] font-bold uppercase hover:bg-red-800"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Block Specific Form Fields */}
                    {block.type === 'heading' && (
                      <div className="grid grid-cols-4 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Level</label>
                          <select
                            value={block.level || 2}
                            onChange={(e) => handleUpdateBlock(block.id, { level: Number(e.target.value) as any })}
                            className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                          >
                            <option value={1}>H1</option>
                            <option value={2}>H2</option>
                            <option value={3}>H3</option>
                            <option value={4}>H4</option>
                          </select>
                        </div>
                        <div className="col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Heading Text</label>
                          <input
                            type="text"
                            value={block.text}
                            onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                            className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {block.type === 'text' && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">
                          Rich Text Content (HTML sanitized before render)
                        </label>
                        <textarea
                          rows={4}
                          value={block.content}
                          onChange={(e) => handleUpdateBlock(block.id, { content: e.target.value })}
                          className="w-full p-2 bg-black border border-white/20 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    )}

                    {block.type === 'image' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Image URL</label>
                            <input
                              type="text"
                              value={block.url}
                              onChange={(e) => handleUpdateBlock(block.id, { url: e.target.value })}
                              placeholder="/uploads/... or https://..."
                              className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Alt Text</label>
                            <input
                              type="text"
                              value={block.alt}
                              onChange={(e) => handleUpdateBlock(block.id, { alt: e.target.value })}
                              className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Caption</label>
                          <input
                            type="text"
                            value={block.caption || ''}
                            onChange={(e) => handleUpdateBlock(block.id, { caption: e.target.value })}
                            placeholder="Optional caption"
                            className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                          />
                        </div>
                        <div className="pt-1">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleBlockImageUpload(block.id, f, block.alt);
                            }}
                            className="text-xs text-white/70 file:mr-2 file:py-1 file:px-2 file:border-0 file:bg-white/10 file:text-white file:text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {block.type === 'quote' && (
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Quote Text</label>
                          <input
                            type="text"
                            value={block.text}
                            onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                            className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Author</label>
                          <input
                            type="text"
                            value={block.author || ''}
                            onChange={(e) => handleUpdateBlock(block.id, { author: e.target.value })}
                            className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {block.type === 'gallery' && (
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold uppercase text-white/60">
                          Gallery Images ({block.images.length})
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const nextImages = [...block.images, { url: '', alt: 'Gallery visual', caption: '' }];
                              handleUpdateBlock(block.id, { images: nextImages });
                            }}
                            className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase"
                          >
                            + Add Image to Gallery
                          </button>
                        </div>
                        {block.images.map((gImg, gIdx) => (
                          <div key={gIdx} className="grid grid-cols-3 gap-2 bg-black/60 p-2 border border-white/10">
                            <input
                              type="text"
                              value={gImg.url}
                              onChange={(e) => {
                                const next = [...block.images];
                                next[gIdx].url = e.target.value;
                                handleUpdateBlock(block.id, { images: next });
                              }}
                              placeholder="Image URL"
                              className="h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                            />
                            <input
                              type="text"
                              value={gImg.alt}
                              onChange={(e) => {
                                const next = [...block.images];
                                next[gIdx].alt = e.target.value;
                                handleUpdateBlock(block.id, { images: next });
                              }}
                              placeholder="Alt text"
                              className="h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={gImg.caption || ''}
                                onChange={(e) => {
                                  const next = [...block.images];
                                  next[gIdx].caption = e.target.value;
                                  handleUpdateBlock(block.id, { images: next });
                                }}
                                placeholder="Caption"
                                className="w-full h-8 px-2 bg-black border border-white/20 text-white text-xs outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = block.images.filter((_, i) => i !== gIdx);
                                  handleUpdateBlock(block.id, { images: next });
                                }}
                                className="px-2 py-1 bg-red-950 text-red-200 text-xs"
                              >
                                &times;
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-4 border-t border-white/10">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 bg-brand-red text-white font-bold text-xs uppercase hover:bg-white hover:text-ink transition-colors disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Page & Create Snapshot'}
            </button>
          </div>
        </form>

        {/* Live Preview & Version History Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Preview */}
          <div className="bg-paper p-6 border-2 border-white/20 text-ink">
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-black/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-red">
                Live Render Preview
              </span>
              <span className="text-xs font-semibold text-ink/50">
                {published ? 'Published' : 'Draft (Unpublished)'}
              </span>
            </div>

            <h1 className="font-display text-3xl text-ink tracking-tight mb-6">
              {title || 'Page Title'}
            </h1>

            {blocks.length === 0 ? (
              <p className="text-sm text-ink/40 italic">Add content blocks to see live preview.</p>
            ) : (
              <BlockRenderer blocks={blocks} />
            )}
          </div>

          {/* Version History */}
          <div className="bg-[#1a1a1a] p-6 border-2 border-white/10 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="font-display text-lg text-white">Version History</h3>
              <span className="text-xs text-white/50">{activeVersions.length} snapshots</span>
            </div>

            {activeVersions.length === 0 ? (
              <p className="text-xs text-white/50 italic">
                No past versions archived yet. Every save operation creates an immutable snapshot.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {activeVersions.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 bg-black/40 border border-white/10 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white truncate max-w-[180px]">
                        {v.title || 'Untitled Snapshot'}
                      </div>
                      <div className="text-[10px] text-white/50">
                        {new Date(v.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRevert(v.id)}
                      className="px-3 py-1 bg-white/10 hover:bg-brand-red text-white text-[10px] font-bold uppercase transition-colors"
                    >
                      Revert
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
