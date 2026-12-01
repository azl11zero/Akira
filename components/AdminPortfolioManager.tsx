'use client';

import React, { useState } from 'react';
import { PortfolioItem } from '@/types';
import { savePortfolioItemAction, deletePortfolioItemAction } from '@/app/actions/admin';

export default function AdminPortfolioManager({
  initialItems,
}: {
  initialItems: PortfolioItem[];
}) {
  const [items, setItems] = useState<PortfolioItem[]>(initialItems);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'COSPLAY' | 'COMMISSION'>('COSPLAY');
  const [slug, setSlug] = useState('');
  const [series, setSeries] = useState('');
  const [character, setCharacter] = useState('');
  const [year, setYear] = useState<number | ''>(new Date().getFullYear());
  const [cover, setCover] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');
  const [awards, setAwards] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const [isFeatured, setIsFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [gallery, setGallery] = useState<Array<{ media: string; caption?: string; sortOrder: number }>>([]);

  const openCreate = () => {
    setError(null);
    setMessage(null);
    setIsCreating(true);
    setEditingItem(null);
    setTitle('');
    setType('COSPLAY');
    setSlug('');
    setSeries('');
    setCharacter('');
    setYear(new Date().getFullYear());
    setCover('');
    setSummary('');
    setBody('');
    setTags('');
    setAwards('');
    setStatus('DRAFT');
    setIsFeatured(false);
    setSeoTitle('');
    setSeoDescription('');
    setGallery([]);
  };

  const openEdit = (item: PortfolioItem) => {
    setError(null);
    setMessage(null);
    setIsCreating(false);
    setEditingItem(item);
    setTitle(item.title);
    setType(item.type || 'COSPLAY');
    setSlug(item.slug);
    setSeries(item.series || '');
    setCharacter(item.character || '');
    setYear(item.year || '');
    setCover(item.cover || item.coverImage || '');
    setSummary(item.summary || '');
    setBody(item.body || '');
    setTags(item.tags || '');
    setAwards(item.awards || item.award || '');
    setStatus(item.status || (item.published ? 'PUBLISHED' : 'DRAFT'));
    setIsFeatured(item.isFeatured || false);
    setSeoTitle(item.seoTitle || '');
    setSeoDescription(item.seoDescription || '');
    setGallery(
      item.images?.map((img, i) => ({
        media: img.media,
        caption: img.caption || '',
        sortOrder: img.sortOrder ?? i,
      })) || []
    );
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isCreating || !slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
      );
    }
  };

  const addGalleryImage = () => {
    setGallery([...gallery, { media: '', caption: '', sortOrder: gallery.length }]);
  };

  const removeGalleryImage = (idx: number) => {
    setGallery(gallery.filter((_, i) => i !== idx));
  };

  const moveGalleryImage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= gallery.length) return;
    const updated = [...gallery];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setGallery(updated.map((item, idx) => ({ ...item, sortOrder: idx })));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await savePortfolioItemAction({
        id: editingItem?.id,
        title: title.trim(),
        type,
        slug: slug.trim().toLowerCase(),
        series: series.trim() || undefined,
        character: character.trim() || undefined,
        year: year ? Number(year) : undefined,
        cover: cover.trim() || undefined,
        summary: summary.trim() || undefined,
        body: body.trim() || undefined,
        tags: tags.trim() || undefined,
        awards: awards.trim() || undefined,
        status,
        isFeatured,
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
        images: gallery.filter((g) => g.media.trim().length > 0),
      });

      if (res.success && res.item) {
        if (editingItem) {
          setItems(items.map((i) => (i.id === res.item.id ? (res.item as PortfolioItem) : i)));
        } else {
          setItems([res.item as PortfolioItem, ...items]);
        }
        setMessage(`Portfolio item "${res.item.title}" saved successfully.`);
        setEditingItem(null);
        setIsCreating(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save portfolio item.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${itemTitle}"?`)) return;
    try {
      await deletePortfolioItemAction(id);
      setItems(items.filter((i) => i.id !== id));
      if (editingItem?.id === id) {
        setEditingItem(null);
        setIsCreating(false);
      }
      setMessage(`Deleted "${itemTitle}".`);
    } catch {
      alert('Failed to delete portfolio item');
    }
  };

  return (
    <div className="space-y-8">
      {/* Top action bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 border border-white/10 p-4">
        <div>
          <h2 className="font-display text-xl text-white">Portfolio Archives</h2>
          <p className="text-white/60 text-xs mt-0.5">
            Artisan builds, competitive stage suits, and 1:1 props.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 bg-brand-red text-white text-xs uppercase tracking-wider font-bold hover:bg-brand-red/90 transition-colors"
        >
          + Create Masterwork
        </button>
      </div>

      {message && (
        <div className="bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 px-4 py-2 text-xs">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-950/80 border border-brand-red text-red-300 px-4 py-2 text-xs">
          {error}
        </div>
      )}

      {/* Editor Modal / Panel */}
      {(isCreating || editingItem) && (
        <div className="bg-white/5 border border-white/20 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="font-display text-2xl text-white">
              {isCreating ? 'Create Portfolio Piece' : `Edit: ${editingItem?.title}`}
            </h3>
            <button
              onClick={() => {
                setIsCreating(false);
                setEditingItem(null);
              }}
              className="text-white/60 hover:text-white text-xl leading-none"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                  Title <span className="text-brand-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Genji Oni Armor Set"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                  Project Type <span className="text-brand-red">*</span>
                </label>
                <select
                  required
                  value={type}
                  onChange={(e) => setType(e.target.value as 'COSPLAY' | 'COMMISSION')}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                >
                  <option value="COSPLAY">COSPLAY</option>
                  <option value="COMMISSION">COMMISSION</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                  URL Slug <span className="text-brand-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))}
                  placeholder="genji-oni-armor-set"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">Series / Origin</label>
                <input
                  type="text"
                  value={series}
                  onChange={(e) => setSeries(e.target.value)}
                  placeholder="Overwatch"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">Character</label>
                <input
                  type="text"
                  value={character}
                  onChange={(e) => setCharacter(e.target.value)}
                  placeholder="Genji Shimada"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">Build Year</label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value ? Number(e.target.value) : '')}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                  Cover Image URL (Admin Upload)
                </label>
                <input
                  type="text"
                  value={cover}
                  onChange={(e) => setCover(e.target.value)}
                  placeholder="/uploads/portfolio-genji-cover.webp"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                  Awards / Distinctions
                </label>
                <input
                  type="text"
                  value={awards}
                  onChange={(e) => setAwards(e.target.value)}
                  placeholder="e.g. Masterclass Champion, WCS Prelims"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-white/70 mb-1">Summary / Hook</label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="High-density EVA foam and automotive two-stage urethane finish..."
                className="w-full p-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                Body &amp; Technical Notes (Sanitized HTML / Rich Text)
              </label>
              <textarea
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="<p>Full fabrication breakdown: chest harness articulation, integrated pneumatic servos...</p>"
                className="w-full p-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red font-mono text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="foam, armor, automotive, leds, servos"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
              <div className="flex items-center gap-6 pt-5">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="portfolio-featured"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 accent-brand-red"
                  />
                  <label htmlFor="portfolio-featured" className="text-xs uppercase font-bold text-white">
                    Feature on /featured
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs uppercase font-bold text-white/70">Status:</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                    className="bg-black/60 border border-white/20 text-white text-xs px-3 py-1.5 outline-none"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Gallery Images with reordering */}
            <div className="border border-white/10 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-white/70">Gallery Images</span>
                <button
                  type="button"
                  onClick={addGalleryImage}
                  className="px-3 py-1 bg-white/10 text-white text-xs uppercase tracking-wider hover:bg-white/20"
                >
                  + Add Image
                </button>
              </div>

              {gallery.map((img, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-black/40 p-2 border border-white/10">
                  <span className="text-xs text-white/50 w-6">#{idx + 1}</span>
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={img.media}
                    onChange={(e) => {
                      const updated = [...gallery];
                      updated[idx].media = e.target.value;
                      setGallery(updated);
                    }}
                    className="flex-1 h-8 px-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                  <input
                    type="text"
                    placeholder="Caption"
                    value={img.caption || ''}
                    onChange={(e) => {
                      const updated = [...gallery];
                      updated[idx].caption = e.target.value;
                      setGallery(updated);
                    }}
                    className="flex-1 h-8 px-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveGalleryImage(idx, 'up')}
                    className="px-2 py-1 bg-white/10 text-white text-xs disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === gallery.length - 1}
                    onClick={() => moveGalleryImage(idx, 'down')}
                    className="px-2 py-1 bg-white/10 text-white text-xs disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    className="px-2 py-1 bg-red-900/60 text-red-300 text-xs hover:bg-red-800"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            {/* SEO Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/10 pt-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">SEO Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Defaults to item title"
                  className="w-full h-9 px-3 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">SEO Description</label>
                <input
                  type="text"
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Meta description for search indexes"
                  className="w-full h-9 px-3 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingItem(null);
                }}
                className="px-4 py-2 bg-white/10 text-white text-xs uppercase tracking-wider hover:bg-white/20"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-brand-red text-white text-xs uppercase tracking-wider font-bold hover:bg-brand-red/90"
              >
                {loading ? 'Saving...' : 'Save Portfolio Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Items list */}
      {items.length === 0 ? (
        <div className="text-center py-16 bg-white/5 border border-white/10 text-white/50 text-sm">
          No portfolio pieces created yet. Zero preset content.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const isPub = item.status === 'PUBLISHED' || item.published;
            return (
              <div key={item.id} className="bg-white/5 border border-white/10 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        isPub ? 'bg-emerald-900 text-emerald-200' : 'bg-amber-900 text-amber-200'
                      }`}
                    >
                      {item.status || (isPub ? 'PUBLISHED' : 'DRAFT')}
                    </span>
                    {item.isFeatured && (
                      <span className="text-[10px] uppercase font-bold text-brand-red">★ Featured</span>
                    )}
                  </div>
                  <h3 className="font-display text-xl text-white mb-1">{item.title}</h3>
                  <div className="text-xs text-white/50 mb-3">
                    /{item.slug} {item.year ? `• ${item.year}` : ''} {item.series ? `• ${item.series}` : ''}
                  </div>
                  {item.summary && (
                    <p className="text-white/70 text-xs line-clamp-3 mb-4">{item.summary}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
                  <button
                    onClick={() => openEdit(item)}
                    className="text-white/80 hover:text-white uppercase font-bold tracking-wider"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.id, item.title)}
                    className="text-red-400 hover:text-red-300 uppercase font-bold tracking-wider"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
