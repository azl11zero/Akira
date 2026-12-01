'use client';

import React, { useState } from 'react';
import { saveNavItemAction, deleteNavItemAction } from '@/app/actions/admin';
import { NavItem } from '@/types';

export default function AdminNavManager({ initialItems }: { initialItems: NavItem[] }) {
  const [items, setItems] = useState<NavItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [href, setHref] = useState('');
  const [parentId, setParentId] = useState<string | null>(null);
  const [location, setLocation] = useState<'header' | 'footer'>('header');
  const [sortOrder, setSortOrder] = useState(0);
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const parentOptions = items.filter((i) => !i.parentId && i.id !== editingId);

  const startEdit = (item?: NavItem) => {
    setError(null);
    setMessage(null);
    if (item) {
      setEditingId(item.id);
      setLabel(item.label);
      setHref(item.href);
      setParentId(item.parentId || null);
      setLocation((item.location as 'header' | 'footer') || 'header');
      setSortOrder(item.sortOrder);
      setVisible(item.visible);
    } else {
      setEditingId('new');
      setLabel('');
      setHref('/');
      setParentId(null);
      setLocation('header');
      setSortOrder(items.length + 1);
      setVisible(true);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    try {
      const res = await saveNavItemAction({
        id: editingId === 'new' ? undefined : editingId!,
        label,
        href,
        parentId,
        location,
        sortOrder: Number(sortOrder),
        visible,
      });

      if (res.success && res.item) {
        if (editingId === 'new') {
          setItems([...items, res.item as NavItem]);
        } else {
          setItems(items.map((i) => (i.id === res.item.id ? (res.item as NavItem) : i)));
        }
        setMessage('Navigation item saved and revalidated.');
        setEditingId(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save navigation item.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this navigation item?')) return;
    try {
      await deleteNavItemAction(id);
      setItems(items.filter((i) => i.id !== id));
      setMessage('Navigation item deleted.');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete navigation item.');
    }
  };

  return (
    <div className="space-y-8">
      {error && <div className="p-4 bg-red-950/60 border-2 border-red-500 text-red-200 text-sm font-semibold">{error}</div>}
      {message && <div className="p-4 bg-green-950/60 border-2 border-green-500 text-green-200 text-sm font-semibold">{message}</div>}

      <div className="flex justify-between items-center">
        <h2 className="font-display text-2xl text-white">Header Menu Items</h2>
        <button
          type="button"
          onClick={() => startEdit()}
          className="px-5 py-2.5 bg-brand-red text-white font-bold text-xs uppercase hover:bg-white hover:text-ink transition-colors"
        >
          + Add Nav Item
        </button>
      </div>

      {editingId && (
        <form onSubmit={handleSave} className="bg-[#1f1f1f] p-6 border-2 border-brand-red space-y-4 max-w-xl">
          <h3 className="font-display text-xl text-white">
            {editingId === 'new' ? 'New Navigation Item' : 'Edit Navigation Item'}
          </h3>

          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">Item Label</label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Shop, Portfolio, Tutorials"
              className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">Target URL</label>
            <input
              type="text"
              required
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="/patterns, /portfolio, /tutorials"
              className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-white/70 mb-1">Menu Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value as 'header' | 'footer')}
                className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              >
                <option value="header">Header Navigation</option>
                <option value="footer">Footer Navigation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-white/70 mb-1">Parent Item (Header Only)</label>
              <select
                value={parentId || ''}
                onChange={(e) => setParentId(e.target.value || null)}
                className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              >
                <option value="">None (Top-Level Link)</option>
                {parentOptions.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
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

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="nav-visible"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="w-4 h-4 accent-brand-red"
            />
            <label htmlFor="nav-visible" className="text-sm font-semibold text-white">
              Visible in Header
            </label>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              className="px-6 py-2 bg-brand-red text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
            >
              Save Item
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
              <th className="p-4">Level</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-white/50">
                  No custom navigation items configured. Default fallback nav is currently active.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const isChild = !!item.parentId;
                return (
                  <tr key={item.id} className="hover:bg-white/5">
                    <td className="p-4 font-bold">{item.sortOrder}</td>
                    <td className="p-4 font-bold text-white">
                      {isChild ? <span className="text-white/40 mr-2">&mdash;</span> : null}
                      {item.label}
                    </td>
                    <td className="p-4 text-white/70 font-mono text-xs">{item.href}</td>
                    <td className="p-4 text-xs uppercase text-white/60">
                      {isChild ? 'Dropdown Sub-item' : 'Top Level'}
                    </td>
                    <td className="p-4">
                      {item.visible ? (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-green-950 text-green-400 border border-green-700/50">
                          Active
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
                        onClick={() => startEdit(item)}
                        className="px-3 py-1 bg-white/10 text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="px-3 py-1 bg-red-950/60 border border-red-800 text-red-300 text-xs font-bold uppercase hover:bg-red-800 hover:text-white transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
