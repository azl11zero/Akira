'use client';

import React, { useState } from 'react';
import { saveFaqItemAction, deleteFaqItemAction } from '@/app/actions/admin';
import { FaqItem } from '@/types';

export default function AdminFaqManager({ initialFaqs }: { initialFaqs: FaqItem[] }) {
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const startEdit = (item?: FaqItem) => {
    setError(null);
    setMessage(null);
    if (item) {
      setEditingId(item.id);
      setQuestion(item.question);
      setAnswer(item.answer);
      setSortOrder(item.sortOrder);
      setVisible(item.visible);
    } else {
      setEditingId('new');
      setQuestion('');
      setAnswer('');
      setSortOrder(faqs.length + 1);
      setVisible(true);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    try {
      const res = await saveFaqItemAction({
        id: editingId === 'new' ? undefined : editingId!,
        question: question.trim(),
        answer: answer.trim(),
        sortOrder: Number(sortOrder),
        visible,
      });

      if (res.success && res.faq) {
        if (editingId === 'new') {
          setFaqs([...faqs, res.faq as FaqItem]);
        } else {
          setFaqs(faqs.map((f) => (f.id === res.faq.id ? (res.faq as FaqItem) : f)));
        }
        setMessage('FAQ item saved. Changes revalidated on About page.');
        setEditingId(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save FAQ item.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this FAQ item?')) return;
    try {
      await deleteFaqItemAction(id);
      setFaqs(faqs.filter((f) => f.id !== id));
      setMessage('FAQ item deleted.');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete FAQ item.');
    }
  };

  return (
    <div className="space-y-8">
      {error && <div className="p-4 bg-red-950/60 border-2 border-red-500 text-red-200 text-sm font-semibold">{error}</div>}
      {message && <div className="p-4 bg-green-950/60 border-2 border-green-500 text-green-200 text-sm font-semibold">{message}</div>}

      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-2xl text-white">Frequently Asked Questions (FAQ)</h2>
          <p className="text-white/60 text-xs mt-1">
            FAQ items appear at the bottom of the public <strong>/about</strong> page only when published items exist.
          </p>
        </div>
        <button
          type="button"
          onClick={() => startEdit()}
          className="px-5 py-2.5 bg-brand-red text-white font-bold text-xs uppercase hover:bg-white hover:text-ink transition-colors"
        >
          + Add FAQ Item
        </button>
      </div>

      {editingId && (
        <form onSubmit={handleSave} className="bg-[#1f1f1f] p-6 border-2 border-brand-red space-y-4 max-w-2xl">
          <h3 className="font-display text-xl text-white">
            {editingId === 'new' ? 'New FAQ Item' : 'Edit FAQ Item'}
          </h3>

          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">Question</label>
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Can I sell physical props made from your blueprints?"
              className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-white/70 mb-1">Answer</label>
            <textarea
              required
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Detailed answer explaining policies or craftsmanship specifications..."
              className="w-full p-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-white/70 mb-1">Sort Order</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="faq-visible"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="w-4 h-4 accent-brand-red"
              />
              <label htmlFor="faq-visible" className="text-sm font-semibold text-white">
                Visible on /about page
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              className="px-6 py-2 bg-brand-red text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
            >
              Save FAQ Item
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

      {/* FAQs Table */}
      <div className="border-2 border-white/10 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/60 text-white/60 font-body uppercase text-xs tracking-wider border-b-2 border-white/10">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Question</th>
              <th className="p-4">Answer Preview</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {faqs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-white/50">
                  No FAQ items created. The FAQ section will not render on the /about page.
                </td>
              </tr>
            ) : (
              faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-white/5">
                  <td className="p-4 font-bold">{faq.sortOrder}</td>
                  <td className="p-4 font-bold text-white max-w-xs">{faq.question}</td>
                  <td className="p-4 text-white/70 text-xs truncate max-w-sm">{faq.answer}</td>
                  <td className="p-4">
                    {faq.visible ? (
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
                      onClick={() => startEdit(faq)}
                      className="px-3 py-1 bg-white/10 text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(faq.id)}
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
