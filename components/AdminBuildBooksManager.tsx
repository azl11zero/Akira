'use client';

import React, { useState } from 'react';
import { BuildBook, BuildBookMaterial, BuildBookStep } from '@/types';
import { saveBuildBookAction, deleteBuildBookAction } from '@/app/actions/admin';

export default function AdminBuildBooksManager({
  initialBooks,
}: {
  initialBooks: BuildBook[];
}) {
  const [books, setBooks] = useState<BuildBook[]>(initialBooks);
  const [editingBook, setEditingBook] = useState<BuildBook | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [summary, setSummary] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [estimatedHours, setEstimatedHours] = useState(12);
  const [cover, setCover] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const [isFeatured, setIsFeatured] = useState(false);
  const [relatedProductId, setRelatedProductId] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Materials & Steps
  const [materials, setMaterials] = useState<BuildBookMaterial[]>([]);
  const [steps, setSteps] = useState<BuildBookStep[]>([]);

  const openCreate = () => {
    setError(null);
    setMessage(null);
    setIsCreating(true);
    setEditingBook(null);
    setTitle('');
    setSlug('');
    setSummary('');
    setDifficulty('Intermediate');
    setEstimatedHours(12);
    setCover('');
    setStatus('DRAFT');
    setIsFeatured(false);
    setRelatedProductId('');
    setSeoTitle('');
    setSeoDescription('');
    setMaterials([]);
    setSteps([]);
  };

  const openEdit = (b: BuildBook) => {
    setError(null);
    setMessage(null);
    setIsCreating(false);
    setEditingBook(b);
    setTitle(b.title);
    setSlug(b.slug);
    setSummary(b.summary);
    setDifficulty(b.difficulty || 'Intermediate');
    setEstimatedHours(b.estimatedHours || 12);
    setCover(b.cover || b.coverImage || '');
    setStatus(b.status || (b.published ? 'PUBLISHED' : 'DRAFT'));
    setIsFeatured(b.isFeatured || false);
    setRelatedProductId(b.relatedProductId || b.linkedProductSlug || '');
    setSeoTitle(b.seoTitle || '');
    setSeoDescription(b.seoDescription || '');

    try {
      setMaterials(b.materials ? JSON.parse(b.materials) : []);
    } catch {
      setMaterials([]);
    }

    try {
      setSteps(b.steps ? JSON.parse(b.steps) : []);
    } catch {
      setSteps([]);
    }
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

  // Materials helper
  const addMaterial = () => {
    setMaterials([...materials, { name: '', quantity: '1', note: '' }]);
  };

  const removeMaterial = (index: number) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  // Steps helper
  const addStep = () => {
    setSteps([
      ...steps,
      {
        id: `step-${Date.now()}`,
        title: `Step ${steps.length + 1}`,
        content: '',
        imageUrl: '',
      },
    ]);
  };

  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    const updated = [...steps];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setSteps(updated);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await saveBuildBookAction({
        id: editingBook?.id,
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        summary: summary.trim(),
        difficulty,
        estimatedHours: Number(estimatedHours),
        cover: cover.trim() || undefined,
        materials: JSON.stringify(materials.filter((m) => m.name.trim().length > 0)),
        steps: JSON.stringify(steps),
        status,
        isFeatured,
        relatedProductId: relatedProductId.trim() || undefined,
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
      });

      if (res.success && res.item) {
        if (editingBook) {
          setBooks(books.map((b) => (b.id === res.item.id ? (res.item as BuildBook) : b)));
        } else {
          setBooks([res.item as BuildBook, ...books]);
        }
        setMessage(`Build Book "${res.item.title}" saved successfully.`);
        setEditingBook(null);
        setIsCreating(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save build book.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, bookTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${bookTitle}"?`)) return;
    try {
      await deleteBuildBookAction(id);
      setBooks(books.filter((b) => b.id !== id));
      if (editingBook?.id === id) {
        setEditingBook(null);
        setIsCreating(false);
      }
      setMessage(`Deleted "${bookTitle}".`);
    } catch {
      alert('Failed to delete build book');
    }
  };

  return (
    <div className="space-y-8">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 border border-white/10 p-4">
        <div>
          <h2 className="font-display text-xl text-white">Fabrication Build Books</h2>
          <p className="text-white/60 text-xs mt-0.5">
            Step-by-step masterclasses, materials checklists, and techniques.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 bg-brand-red text-white text-xs uppercase tracking-wider font-bold hover:bg-brand-red/90 transition-colors"
        >
          + Create Build Book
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

      {/* Editor Modal */}
      {(isCreating || editingBook) && (
        <div className="bg-white/5 border border-white/20 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="font-display text-2xl text-white">
              {isCreating ? 'Create Artisan Build Book' : `Edit: ${editingBook?.title}`}
            </h3>
            <button
              onClick={() => {
                setIsCreating(false);
                setEditingBook(null);
              }}
              className="text-white/60 hover:text-white text-xl leading-none"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                  Title <span className="text-brand-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Masterclass: Curved Foam Beveling"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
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
                  placeholder="curved-foam-beveling"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Masterclass">Masterclass</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">Estimated Hours</label>
                <input
                  type="number"
                  min="1"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                  Related Pattern Slug (Optional)
                </label>
                <input
                  type="text"
                  value={relatedProductId}
                  onChange={(e) => setRelatedProductId(e.target.value)}
                  placeholder="e.g. oni-mask-pattern"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-white/70 mb-1">
                Cover Image URL (Admin Upload)
              </label>
              <input
                type="text"
                value={cover}
                onChange={(e) => setCover(e.target.value)}
                placeholder="/uploads/buildbook-foam-cover.webp"
                className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-white/70 mb-1">Summary / Hook</label>
              <textarea
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Comprehensive tutorial explaining heat gun surface tension, bevel angle guidance..."
                className="w-full p-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              />
            </div>

            {/* Materials Checklist */}
            <div className="border border-white/10 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-white/70">Materials &amp; Tools Checklist</span>
                <button
                  type="button"
                  onClick={addMaterial}
                  className="px-3 py-1 bg-white/10 text-white text-xs uppercase tracking-wider hover:bg-white/20"
                >
                  + Add Material
                </button>
              </div>

              {materials.map((mat, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-black/40 p-2 border border-white/10">
                  <input
                    type="text"
                    placeholder="Material / Tool Name"
                    value={mat.name}
                    onChange={(e) => {
                      const updated = [...materials];
                      updated[idx].name = e.target.value;
                      setMaterials(updated);
                    }}
                    className="flex-1 h-8 px-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                  <input
                    type="text"
                    placeholder="Quantity / Spec"
                    value={mat.quantity}
                    onChange={(e) => {
                      const updated = [...materials];
                      updated[idx].quantity = e.target.value;
                      setMaterials(updated);
                    }}
                    className="w-28 h-8 px-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                  <input
                    type="text"
                    placeholder="Note / Density"
                    value={mat.note || ''}
                    onChange={(e) => {
                      const updated = [...materials];
                      updated[idx].note = e.target.value;
                      setMaterials(updated);
                    }}
                    className="flex-1 h-8 px-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                  <button
                    type="button"
                    onClick={() => removeMaterial(idx)}
                    className="px-2 py-1 bg-red-900/60 text-red-300 text-xs hover:bg-red-800"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            {/* Steps Section with drag/move reorder */}
            <div className="border border-white/10 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-white/70">Tutorial Steps (Ordered)</span>
                <button
                  type="button"
                  onClick={addStep}
                  className="px-3 py-1 bg-white/10 text-white text-xs uppercase tracking-wider hover:bg-white/20"
                >
                  + Add Step
                </button>
              </div>

              {steps.map((step, idx) => (
                <div key={step.id || idx} className="bg-black/40 p-4 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-red uppercase">Step #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveStep(idx, 'up')}
                        className="px-2 py-1 bg-white/10 text-white text-xs disabled:opacity-30"
                      >
                        ↑ Move Up
                      </button>
                      <button
                        type="button"
                        disabled={idx === steps.length - 1}
                        onClick={() => moveStep(idx, 'down')}
                        className="px-2 py-1 bg-white/10 text-white text-xs disabled:opacity-30"
                      >
                        ↓ Move Down
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        className="px-2 py-1 bg-red-900/60 text-red-300 text-xs hover:bg-red-800"
                      >
                        Delete Step
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Step Title"
                      value={step.title}
                      onChange={(e) => {
                        const updated = [...steps];
                        updated[idx].title = e.target.value;
                        setSteps(updated);
                      }}
                      className="w-full h-8 px-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                    />
                    <input
                      type="text"
                      placeholder="Optional Step Image URL"
                      value={step.imageUrl || ''}
                      onChange={(e) => {
                        const updated = [...steps];
                        updated[idx].imageUrl = e.target.value;
                        setSteps(updated);
                      }}
                      className="w-full h-8 px-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                    />
                  </div>

                  <textarea
                    rows={4}
                    placeholder="Rich text step directions (sanitized HTML)..."
                    value={step.content}
                    onChange={(e) => {
                      const updated = [...steps];
                      updated[idx].content = e.target.value;
                      setSteps(updated);
                    }}
                    className="w-full p-2 bg-black/60 border border-white/20 text-white text-xs outline-none focus:border-brand-red font-mono"
                  />
                </div>
              ))}
            </div>

            {/* Visibility & Status */}
            <div className="flex items-center gap-6 pt-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="book-featured"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-brand-red"
                />
                <label htmlFor="book-featured" className="text-xs uppercase font-bold text-white">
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

            {/* SEO Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/10 pt-4">
              <div>
                <label className="block text-xs uppercase font-bold text-white/70 mb-1">SEO Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Defaults to book title"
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
                  setEditingBook(null);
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
                {loading ? 'Saving...' : 'Save Build Book'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Books List */}
      {books.length === 0 ? (
        <div className="text-center py-16 bg-white/5 border border-white/10 text-white/50 text-sm">
          No build books created yet. Zero preset content.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((b) => {
            const isPub = b.status === 'PUBLISHED' || b.published;
            return (
              <div key={b.id} className="bg-white/5 border border-white/10 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        isPub ? 'bg-emerald-900 text-emerald-200' : 'bg-amber-900 text-amber-200'
                      }`}
                    >
                      {b.status || (isPub ? 'PUBLISHED' : 'DRAFT')}
                    </span>
                    {b.isFeatured && (
                      <span className="text-[10px] uppercase font-bold text-brand-red">★ Featured</span>
                    )}
                  </div>
                  <h3 className="font-display text-xl text-white mb-1">{b.title}</h3>
                  <div className="text-xs text-white/50 mb-3">
                    /{b.slug} • {b.difficulty} • {b.estimatedHours}h
                  </div>
                  <p className="text-white/70 text-xs line-clamp-3 mb-4">{b.summary}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
                  <button
                    onClick={() => openEdit(b)}
                    className="text-white/80 hover:text-white uppercase font-bold tracking-wider"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(b.id, b.title)}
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
