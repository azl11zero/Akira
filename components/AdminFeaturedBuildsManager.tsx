/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import { saveFeaturedBuildAction, deleteFeaturedBuildAction, uploadMediaAction } from '@/app/actions/admin';

export interface FeaturedBuildRecord {
  id: string;
  image: string;
  alt: string;
  builderName: string;
  caption: string;
  url?: string | null;
  permissionConfirmed: boolean;
  sortOrder: number;
  status: 'DRAFT' | 'PUBLISHED';
}

export default function AdminFeaturedBuildsManager({ initialBuilds }: { initialBuilds: FeaturedBuildRecord[] }) {
  const [builds, setBuilds] = useState<FeaturedBuildRecord[]>(initialBuilds);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [image, setImage] = useState('');
  const [alt, setAlt] = useState('');
  const [builderName, setBuilderName] = useState('');
  const [caption, setCaption] = useState('');
  const [url, setUrl] = useState('');
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAlt, setUploadAlt] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const startEdit = (build?: FeaturedBuildRecord) => {
    setError(null);
    setMessage(null);
    setUploadFile(null);
    setUploadAlt('');

    if (build) {
      setEditingId(build.id);
      setImage(build.image);
      setAlt(build.alt);
      setBuilderName(build.builderName);
      setCaption(build.caption);
      setUrl(build.url || '');
      setPermissionConfirmed(build.permissionConfirmed);
      setSortOrder(build.sortOrder);
      setStatus(build.status);
    } else {
      setEditingId('new');
      setImage('');
      setAlt('');
      setBuilderName('');
      setCaption('');
      setUrl('');
      setPermissionConfirmed(false);
      setSortOrder(builds.length + 1);
      setStatus('DRAFT');
    }
  };

  const handleUploadImage = async () => {
    if (!uploadFile) return;
    if (!uploadAlt || uploadAlt.trim().length < 2) {
      setError('Alt text is required for image upload (min 2 characters).');
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('alt', uploadAlt.trim());

      const res = await uploadMediaAction(fd);
      if (res && res.success && res.media) {
        setImage(res.media.url);
        setAlt(uploadAlt.trim());
        setMessage('Image uploaded successfully.');
        setUploadFile(null);
        setUploadAlt('');
      } else {
        setError('Failed to upload image.');
      }
    } catch (err: any) {
      setError(err?.message || 'Upload error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (status === 'PUBLISHED' && !permissionConfirmed) {
      setError('A build cannot be published unless permission is confirmed.');
      return;
    }

    if (!image) {
      setError('An image is required.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        id: editingId === 'new' ? undefined : editingId || undefined,
        image,
        alt,
        builderName,
        caption,
        url: url.trim() ? url.trim() : null,
        permissionConfirmed,
        sortOrder: Number(sortOrder),
        status,
      };

      const res = await saveFeaturedBuildAction(payload);
      if (res.success && res.item) {
        setMessage('Featured build saved successfully.');
        const updated = res.item as FeaturedBuildRecord;
        if (editingId === 'new') {
          setBuilds([...builds, updated]);
        } else {
          setBuilds(builds.map((b) => (b.id === updated.id ? updated : b)));
        }
        setEditingId(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save build.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this featured build?')) return;
    try {
      await deleteFeaturedBuildAction(id);
      setBuilds(builds.filter((b) => b.id !== id));
      if (editingId === id) setEditingId(null);
      setMessage('Build deleted.');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete build.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl text-white">Community Featured Builds</h2>
          <p className="text-white/60 text-sm mt-1">
            Showcase works by makers who used your patterns. Builds require explicit permission confirmed before publishing.
          </p>
        </div>
        <button
          onClick={() => startEdit()}
          className="px-5 py-2.5 bg-brand-red text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-ink transition-colors"
        >
          + Add Featured Build
        </button>
      </div>

      {message && (
        <div className="p-4 bg-green-950/60 border-2 border-green-500 text-green-200 text-sm font-semibold">
          {message}
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-950/60 border-2 border-red-500 text-red-200 text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Editor Modal / Panel */}
      {editingId && (
        <form onSubmit={handleSave} className="p-6 bg-[#1f1f1f] border-2 border-white/20 space-y-6">
          <h3 className="font-display text-xl text-white">
            {editingId === 'new' ? 'New Featured Build' : 'Edit Featured Build'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white mb-2">
                Builder Name *
              </label>
              <input
                type="text"
                required
                value={builderName}
                onChange={(e) => setBuilderName(e.target.value)}
                placeholder="e.g. Elena Cosplay"
                className="w-full h-11 px-4 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white mb-2">
                Website / Social Link (Optional HTTPS URL)
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full h-11 px-4 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white mb-2">
              Caption *
            </label>
            <textarea
              required
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Built using the Tier-3 Samurai Cuirass blueprint with 10mm high-density foam."
              className="w-full p-4 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          {/* Image & Alt */}
          <div className="p-4 bg-black/30 border border-white/10 space-y-4">
            <h4 className="font-display text-sm text-white">Build Photo</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/70 mb-1">Image URL *</label>
                <input
                  type="text"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/uploads/... or https://..."
                  className="w-full h-10 px-3 bg-black/50 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1">Alt Text *</label>
                <input
                  type="text"
                  required
                  value={alt}
                  onChange={(e) => setAlt(e.target.value)}
                  placeholder="Description of the build image"
                  className="w-full h-10 px-3 bg-black/50 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                />
              </div>
            </div>

            {/* Upload Helper */}
            <div className="pt-3 border-t border-white/10">
              <span className="block text-xs text-white/50 mb-2">Or upload new photo:</span>
              <div className="flex items-center gap-3 flex-wrap">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="text-xs text-white/70 file:mr-2 file:py-1 file:px-3 file:bg-white/10 file:border-0 file:text-white file:text-xs"
                />
                <input
                  type="text"
                  value={uploadAlt}
                  onChange={(e) => setUploadAlt(e.target.value)}
                  placeholder="Upload Alt Text"
                  className="h-8 px-2 bg-black/50 border border-white/20 text-white text-xs"
                />
                <button
                  type="button"
                  disabled={isUploading || !uploadFile}
                  onClick={handleUploadImage}
                  className="px-3 py-1 bg-white/20 text-white text-xs hover:bg-white hover:text-ink disabled:opacity-50"
                >
                  {isUploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>

            {image && (
              <div className="mt-2">
                <img src={image} alt={alt || 'preview'} className="h-28 object-cover border border-white/20" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white mb-2">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full h-11 px-4 bg-black/40 border border-white/20 text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white mb-2">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                className="w-full h-11 px-4 bg-black/40 border border-white/20 text-white text-sm outline-none"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </div>

            <div className="pt-5">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissionConfirmed}
                  onChange={(e) => setPermissionConfirmed(e.target.checked)}
                  className="w-5 h-5 accent-brand-red"
                />
                <span className="text-xs text-white font-medium">
                  Permission Confirmed (Required to publish)
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t border-white/10">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 bg-brand-red text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-ink transition-colors disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Build'}
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-6 py-3 bg-white/10 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/20 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Builds Table */}
      {builds.length === 0 ? (
        <div className="p-8 bg-[#1f1f1f] border-2 border-white/10 text-center text-white/50 text-sm">
          No featured builds registered yet. Click &quot;+ Add Featured Build&quot; above.
        </div>
      ) : (
        <div className="bg-[#1f1f1f] border-2 border-white/10 overflow-x-auto">
          <table className="w-full text-left text-sm text-white">
            <thead className="bg-black/50 text-xs uppercase tracking-wider text-white/60 border-b border-white/10">
              <tr>
                <th className="p-4">Image</th>
                <th className="p-4">Builder</th>
                <th className="p-4">Caption</th>
                <th className="p-4">Permission</th>
                <th className="p-4">Status</th>
                <th className="p-4">Order</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {builds.map((b) => (
                <tr key={b.id} className="hover:bg-white/5">
                  <td className="p-4">
                    <img src={b.image} alt={b.alt} className="w-16 h-12 object-cover border border-white/20" />
                  </td>
                  <td className="p-4 font-bold">
                    {b.url ? (
                      <a href={b.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-red underline">
                        {b.builderName}
                      </a>
                    ) : (
                      b.builderName
                    )}
                  </td>
                  <td className="p-4 max-w-xs truncate text-white/70">{b.caption}</td>
                  <td className="p-4">
                    {b.permissionConfirmed ? (
                      <span className="text-green-400 font-bold text-xs">✓ Confirmed</span>
                    ) : (
                      <span className="text-red-400 font-bold text-xs">✗ Not Confirmed</span>
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 ${
                        b.status === 'PUBLISHED' ? 'bg-green-900/60 text-green-300' : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="p-4">{b.sortOrder}</td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => startEdit(b)}
                      className="px-3 py-1 bg-white/10 text-xs font-bold hover:bg-white hover:text-ink"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(b.id)}
                      className="px-3 py-1 bg-red-950/60 text-red-300 text-xs font-bold hover:bg-red-800 hover:text-white"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
