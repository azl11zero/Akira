/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import { saveFeaturedTileAction, deleteFeaturedTileAction, uploadMediaAction } from '@/app/actions/admin';
import { FeaturedTile } from '@/types';

export default function AdminTilesManager({ initialTiles }: { initialTiles: FeaturedTile[] }) {
  const [tiles, setTiles] = useState<FeaturedTile[]>(initialTiles);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [href, setHref] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [displayMode, setDisplayMode] = useState<'cutout' | 'cover'>('cover');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [visible, setVisible] = useState(true);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAlt, setUploadAlt] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const startEdit = (tile?: FeaturedTile) => {
    setError(null);
    setMessage(null);
    setUploadFile(null);
    setUploadAlt('');

    if (tile) {
      setEditingId(tile.id);
      setLabel(tile.label);
      setHref(tile.href);
      setSortOrder(tile.sortOrder);
      setDisplayMode(tile.displayMode);
      setImageUrl(tile.imageUrl || null);
      setVisible(tile.visible);
    } else {
      setEditingId('new');
      setLabel('');
      setHref('/patterns/');
      setSortOrder(tiles.length + 1);
      setDisplayMode('cover');
      setImageUrl(null);
      setVisible(true);
    }
  };

  const handleUploadImage = async () => {
    if (!uploadFile) return;
    if (!uploadAlt || uploadAlt.trim().length < 2) {
      setError('Alt text is required for media accessibility (min 2 chars).');
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('alt', uploadAlt.trim());

      const res = await uploadMediaAction(fd);
      if (res.success && res.media) {
        setImageUrl(res.media.url);
        setMessage('Media uploaded and processed to WebP/AVIF.');
        setUploadFile(null);
        setUploadAlt('');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload image.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    try {
      const res = await saveFeaturedTileAction({
        id: editingId === 'new' ? undefined : editingId!,
        label,
        href,
        sortOrder: Number(sortOrder),
        displayMode,
        imageUrl: imageUrl || null,
        visible,
        useLatestFromCategory: false,
      });

      if (res.success && res.tile) {
        if (editingId === 'new') {
          setTiles([...tiles, res.tile as FeaturedTile]);
        } else {
          setTiles(tiles.map((t) => (t.id === res.tile.id ? (res.tile as FeaturedTile) : t)));
        }
        setMessage('Featured tile saved successfully.');
        setEditingId(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save featured tile.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this featured tile?')) return;
    try {
      await deleteFeaturedTileAction(id);
      setTiles(tiles.filter((t) => t.id !== id));
      setMessage('Featured tile deleted.');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete featured tile.');
    }
  };

  return (
    <div className="space-y-8">
      {error && <div className="p-4 bg-red-950/60 border-2 border-red-500 text-red-200 text-sm font-semibold">{error}</div>}
      {message && <div className="p-4 bg-green-950/60 border-2 border-green-500 text-green-200 text-sm font-semibold">{message}</div>}

      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-2xl text-white">Featured Homepage Tiles (Parallelograms)</h2>
          <p className="text-white/60 text-xs mt-1">
            Display up to 4 slanted tiles on the homepage. Optional image (cutout or cover). If no image is set, displays as a plain tile with current slide accent color.
          </p>
        </div>
        <button
          type="button"
          onClick={() => startEdit()}
          className="px-5 py-2.5 bg-brand-red text-white font-bold text-xs uppercase hover:bg-white hover:text-ink transition-colors"
        >
          + Add New Tile
        </button>
      </div>

      {editingId && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 bg-[#1f1f1f] p-6 border-2 border-brand-red">
          <form onSubmit={handleSave} className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-xl text-white">
              {editingId === 'new' ? 'New Featured Tile' : 'Edit Featured Tile'}
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Tile Label</label>
                <input
                  type="text"
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Foam Armor Patterns"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Target Link (href)</label>
                <input
                  type="text"
                  required
                  value={href}
                  onChange={(e) => setHref(e.target.value)}
                  placeholder="/patterns or /tutorials"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Display Mode</label>
                <select
                  value={displayMode}
                  onChange={(e) => setDisplayMode(e.target.value as 'cutout' | 'cover')}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                >
                  <option value="cover">Cover (Full Tile Background)</option>
                  <option value="cutout">Cutout (Floating Subject PNG/WebP)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            {/* Media Upload & Image URL */}
            <div className="border border-white/10 p-4 bg-black/30 space-y-3">
              <label className="block text-xs font-bold uppercase text-white/90">
                Tile Image (Optional — Leave empty for plain tile)
              </label>

              {imageUrl ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/70 truncate flex-1 font-mono">{imageUrl}</span>
                  <button
                    type="button"
                    onClick={() => setImageUrl(null)}
                    className="px-3 py-1 bg-red-950 text-red-200 border border-red-700 text-xs font-bold uppercase"
                  >
                    Remove Image (Make Plain)
                  </button>
                </div>
              ) : (
                <p className="text-xs text-white/50 italic">No image assigned. This tile will render as a solid color plain tile.</p>
              )}

              <div className="pt-2 border-t border-white/10 space-y-2">
                <span className="block text-[11px] font-bold uppercase text-white/60">Upload New Media</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="text-xs text-white/70 file:mr-2 file:py-1 file:px-2 file:border-0 file:bg-white/10 file:text-white file:text-xs hover:file:bg-white/20"
                  />
                  <input
                    type="text"
                    placeholder="Mandatory Alt Text"
                    value={uploadAlt}
                    onChange={(e) => setUploadAlt(e.target.value)}
                    className="h-8 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                </div>
                {uploadFile && (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={handleUploadImage}
                    className="px-3 py-1 bg-white/20 text-white text-xs font-bold uppercase hover:bg-white hover:text-ink disabled:opacity-50"
                  >
                    {isUploading ? 'Processing...' : 'Upload & Set Image'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="tile-visible"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="w-4 h-4 accent-brand-red"
              />
              <label htmlFor="tile-visible" className="text-sm font-semibold text-white">
                Visible on homepage
              </label>
            </div>

            <div className="flex gap-3 pt-3">
              <button
                type="submit"
                className="px-6 py-2 bg-brand-red text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
              >
                Save Tile
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 bg-white/10 text-white text-xs font-bold uppercase hover:bg-white/20"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Live Mini Preview */}
          <div className="flex flex-col items-center justify-center p-4 bg-black/40 border border-white/10">
            <span className="text-[11px] font-bold uppercase text-white/50 mb-4">Tile Live Preview</span>
            <div className="w-[180px] h-[220px] bg-[#8f0f0f] relative overflow-hidden [transform:skewX(-20deg)] shadow-xl border border-white/20">
              {imageUrl && displayMode === 'cover' && (
                <div
                  className="absolute inset-0 bg-cover bg-center [transform:skewX(20deg)_scale(1.3)]"
                  style={{ backgroundImage: `url(${imageUrl})` }}
                />
              )}
              {imageUrl && displayMode === 'cutout' && (
                <div className="absolute inset-0 flex items-center justify-center [transform:skewX(20deg)]">
                  <img src={imageUrl} alt={label} className="max-h-[85%] max-w-[85%] object-contain" />
                </div>
              )}
              {imageUrl && <div className="absolute inset-0 bg-black/30" />}
              <div className="absolute inset-0 [transform:skewX(20deg)] p-4 flex flex-col justify-between z-10">
                <span className="self-end w-8 h-8 rounded-full bg-white text-ink flex items-center justify-center font-bold text-sm">
                  &rarr;
                </span>
                <span className="font-body text-xs font-black uppercase text-white tracking-wider">
                  {label || 'Tile Label'}
                </span>
              </div>
            </div>
            <span className="text-[10px] text-white/40 mt-3">
              {imageUrl ? `Mode: ${displayMode}` : 'Plain tile (theme accent background)'}
            </span>
          </div>
        </div>
      )}

      {/* Tiles Table */}
      <div className="border-2 border-white/10 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/60 text-white/60 font-body uppercase text-xs tracking-wider border-b-2 border-white/10">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Preview</th>
              <th className="p-4">Label</th>
              <th className="p-4">Target (href)</th>
              <th className="p-4">Mode</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {tiles.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-white/50">
                  No featured tiles configured.
                </td>
              </tr>
            ) : (
              tiles.map((tile) => (
                <tr key={tile.id} className="hover:bg-white/5">
                  <td className="p-4 font-bold">{tile.sortOrder}</td>
                  <td className="p-4">
                    <div className="w-10 h-12 bg-brand-red [transform:skewX(-15deg)] overflow-hidden relative border border-white/20">
                      {tile.imageUrl ? (
                        <img
                          src={tile.imageUrl}
                          alt={tile.label}
                          className="w-full h-full object-cover [transform:skewX(15deg)]"
                        />
                      ) : (
                        <div className="w-full h-full bg-brand-red flex items-center justify-center text-[8px] text-white/50 font-bold">
                          Plain
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-bold text-white">{tile.label}</td>
                  <td className="p-4 text-white/70 font-mono text-xs">{tile.href}</td>
                  <td className="p-4 uppercase text-xs text-white/60">
                    {tile.imageUrl ? tile.displayMode : 'Plain (no img)'}
                  </td>
                  <td className="p-4">
                    {tile.visible ? (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-green-950 text-green-400 border border-green-700/50">
                        Visible
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-white/10 text-white/50">
                        Hidden
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => startEdit(tile)}
                      className="px-3 py-1 bg-white/10 text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tile.id)}
                      className="px-3 py-1 bg-red-950/60 border border-red-800 text-red-300 text-xs font-bold uppercase hover:bg-red-800 hover:text-white transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
