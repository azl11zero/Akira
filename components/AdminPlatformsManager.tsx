'use client';

import React, { useState } from 'react';
import { savePlatformLinkAction, deletePlatformLinkAction } from '@/app/actions/admin';
import { PlatformLink } from '@/types';

export default function AdminPlatformsManager({ initialLinks }: { initialLinks: PlatformLink[] }) {
  const [links, setLinks] = useState<PlatformLink[]>(initialLinks);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [iconKey, setIconKey] = useState('globe');
  const [sortOrder, setSortOrder] = useState(0);
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const startEdit = (item?: PlatformLink) => {
    setError(null);
    setMessage(null);
    if (item) {
      setEditingId(item.id);
      setLabel(item.label);
      setUrl(item.url);
      setIconKey(item.iconKey || 'globe');
      setSortOrder(item.sortOrder);
      setVisible(item.visible);
    } else {
      setEditingId('new');
      setLabel('');
      setUrl('https://');
      setIconKey('globe');
      setSortOrder(links.length + 1);
      setVisible(true);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    try {
      const res = await savePlatformLinkAction({
        id: editingId === 'new' ? undefined : editingId!,
        label,
        url,
        iconKey,
        sortOrder: Number(sortOrder),
        visible,
      });

      if (res.success && res.link) {
        if (editingId === 'new') {
          setLinks([...links, res.link as PlatformLink]);
        } else {
          setLinks(links.map((l) => (l.id === res.link.id ? (res.link as PlatformLink) : l)));
        }
        setMessage('Platform link saved successfully.');
        setEditingId(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save platform link.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this platform link?')) return;
    try {
      await deletePlatformLinkAction(id);
      setLinks(links.filter((l) => l.id !== id));
      setMessage('Platform link deleted.');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete platform link.');
    }
  };

  return (
    <div className="space-y-8">
      {error && <div className="p-4 bg-red-950/60 border-2 border-red-500 text-red-200 text-sm font-semibold">{error}</div>}
      {message && <div className="p-4 bg-green-950/60 border-2 border-green-500 text-green-200 text-sm font-semibold">{message}</div>}

      <div className="flex justify-between items-center">
        <h2 className="font-display text-2xl text-white">Active Social / Platform Links</h2>
        <button
          type="button"
          onClick={() => startEdit()}
          className="px-5 py-2.5 bg-brand-red text-white font-bold text-xs uppercase hover:bg-white hover:text-ink transition-colors"
        >
          + Add New Platform
        </button>
      </div>

      {editingId && (
        <form onSubmit={handleSave} className="bg-[#1f1f1f] p-6 border-2 border-brand-red space-y-4 max-w-xl">
          <h3 className="font-display text-xl text-white">
            {editingId === 'new' ? 'New Platform Link' : 'Edit Platform Link'}
          </h3>

          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">Platform Label</label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Instagram, TikTok, Patreon"
              className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">Secure URL (Strict HTTPS)</label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://instagram.com/akiracozer"
              className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-white/70 mb-1">Icon Key</label>
              <select
                value={iconKey}
                onChange={(e) => setIconKey(e.target.value)}
                className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
                <option value="patreon">Patreon</option>
                <option value="x">X / Twitter</option>
                <option value="globe">General Web / Globe</option>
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

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="platform-visible"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="w-4 h-4 accent-brand-red"
            />
            <label htmlFor="platform-visible" className="text-sm font-semibold text-white">
              Visible in PLATFORMS dialog
            </label>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              className="px-6 py-2 bg-brand-red text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
            >
              Save Link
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
      )}

      <div className="border-2 border-white/10 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/60 text-white/60 font-body uppercase text-xs tracking-wider border-b-2 border-white/10">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Label</th>
              <th className="p-4">Target URL</th>
              <th className="p-4">Icon</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {links.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-white/50">
                  No platform links configured. The PLATFORMS button will remain hidden on the homepage.
                </td>
              </tr>
            ) : (
              links.map((link) => (
                <tr key={link.id} className="hover:bg-white/5">
                  <td className="p-4 font-bold">{link.sortOrder}</td>
                  <td className="p-4 font-bold text-white">{link.label}</td>
                  <td className="p-4 text-white/70 font-mono text-xs truncate max-w-xs">{link.url}</td>
                  <td className="p-4 uppercase text-xs text-white/60">{link.iconKey}</td>
                  <td className="p-4">
                    {link.visible ? (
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
                      onClick={() => startEdit(link)}
                      className="px-3 py-1 bg-white/10 text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(link.id)}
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
