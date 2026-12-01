'use client';

import React, { useState } from 'react';
import { ContactMessage } from '@/types';
import {
  updateMessageStatusAction,
  deleteMessageAction,
  exportMessagesCsvAction,
} from '@/app/actions/admin';

export default function AdminMessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [filter, setFilter] = useState<string>('all');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const unreadCount = messages.filter((m) => m.status === 'new').length;

  const filteredMessages = messages.filter((m) => {
    if (filter === 'all') return true;
    return m.status === filter;
  });

  const handleStatusChange = async (id: string, newStatus: 'new' | 'read' | 'replied' | 'spam') => {
    try {
      await updateMessageStatusAction(id, newStatus);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m))
      );
      if (selectedMessage && selectedMessage.id === id) {
        setSelectedMessage({ ...selectedMessage, status: newStatus });
      }
      setFeedback(`Message status updated to ${newStatus}.`);
      setTimeout(() => setFeedback(null), 3000);
    } catch {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    try {
      await deleteMessageAction(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
      }
      setFeedback('Message deleted.');
      setTimeout(() => setFeedback(null), 3000);
    } catch {
      alert('Failed to delete message');
    }
  };

  const handleExportCsv = async () => {
    setLoading(true);
    try {
      const csv = await exportMessagesCsvAction();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `atelier-messages-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to export CSV');
    } finally {
      setLoading(false);
    }
  };

  const openDetails = (m: ContactMessage) => {
    setSelectedMessage(m);
    if (m.status === 'new') {
      handleStatusChange(m.id, 'read');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar with Badges and CSV export */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 border border-white/10 p-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-xl text-white">Contact Inquiries</span>
          {unreadCount > 0 ? (
            <span
              id="unread-badge"
              className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold bg-brand-red text-white uppercase tracking-wider"
            >
              {unreadCount} Unread
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 text-xs font-bold bg-white/10 text-white/60 uppercase tracking-wider">
              All Caught Up
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            disabled={loading}
            className="px-4 py-2 bg-white/10 text-white text-xs uppercase tracking-wider font-bold hover:bg-white/20 transition-colors"
          >
            {loading ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 px-4 py-2 text-xs">
          {feedback}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        {['all', 'new', 'read', 'replied', 'spam'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
              filter === tab
                ? 'bg-brand-red text-white'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab}
            {tab === 'new' && unreadCount > 0 && ` (${unreadCount})`}
          </button>
        ))}
      </div>

      {/* Messages Table */}
      {filteredMessages.length === 0 ? (
        <div className="text-center py-16 bg-white/5 border border-white/10 text-white/50 text-sm">
          No inquiries found matching criteria.
        </div>
      ) : (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-white/70">
              <tr>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Sender</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Commission</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredMessages.map((m) => {
                const isNew = m.status === 'new';
                const hasCommission = m.project || m.deadline || m.budget;
                return (
                  <tr
                    key={m.id}
                    onClick={() => openDetails(m)}
                    className={`cursor-pointer transition-colors hover:bg-white/5 ${
                      isNew ? 'bg-white/[0.03] font-semibold text-white' : 'text-white/80'
                    }`}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          m.status === 'new'
                            ? 'bg-brand-red text-white'
                            : m.status === 'replied'
                            ? 'bg-emerald-800 text-emerald-200'
                            : m.status === 'spam'
                            ? 'bg-amber-900 text-amber-200'
                            : 'bg-white/10 text-white/70'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div>{m.name}</div>
                      <div className="text-xs text-white/50">{m.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="max-w-[280px] truncate">{m.subject}</div>
                      <div className="text-xs text-white/40 max-w-[280px] truncate">
                        {m.message}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs">
                      {hasCommission ? (
                        <span className="text-brand-red font-medium">
                          {m.project || 'Commission'}
                        </span>
                      ) : (
                        <span className="text-white/40">General</span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs text-white/50">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </td>
                    <td
                      className="py-3 px-4 whitespace-nowrap text-right text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        aria-label={`Change status for message from ${m.name}`}
                        value={m.status}
                        onChange={(e) =>
                          handleStatusChange(
                            m.id,
                            e.target.value as 'new' | 'read' | 'replied' | 'spam'
                          )
                        }
                        className="bg-black border border-white/20 text-white text-xs px-2 py-1 mr-2 outline-none"
                      >
                        <option value="new">New</option>
                        <option value="read">Read</option>
                        <option value="replied">Replied</option>
                        <option value="spam">Spam</option>
                      </select>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="text-red-400 hover:text-red-300 font-bold px-2 py-1 hover:bg-red-500/10 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Message View Modal */}
      {selectedMessage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="message-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div className="bg-[#181818] border-2 border-white/20 max-w-2xl w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-brand-red font-bold">
                  Inquiry Detail
                </span>
                <h2 id="message-modal-title" className="font-display text-2xl text-white mt-1">
                  {selectedMessage.subject}
                </h2>
                <div className="text-xs text-white/50 mt-1">
                  From: <strong className="text-white">{selectedMessage.name}</strong> (
                  {selectedMessage.email}) on{' '}
                  {new Date(selectedMessage.createdAt).toLocaleString()}
                </div>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-white/60 hover:text-white text-2xl leading-none px-2"
                aria-label="Close dialog"
              >
                &times;
              </button>
            </div>

            {/* Optional Commission Details */}
            {(selectedMessage.project || selectedMessage.deadline || selectedMessage.budget) && (
              <div className="grid grid-cols-3 gap-3 p-3 bg-white/5 border border-white/10 text-xs">
                <div>
                  <span className="text-white/50 block">Project Scope:</span>
                  <span className="text-white font-medium">
                    {selectedMessage.project || 'Not specified'}
                  </span>
                </div>
                <div>
                  <span className="text-white/50 block">Target Deadline:</span>
                  <span className="text-white font-medium">
                    {selectedMessage.deadline || 'Not specified'}
                  </span>
                </div>
                <div>
                  <span className="text-white/50 block">Budget:</span>
                  <span className="text-white font-medium">
                    {selectedMessage.budget || 'Not specified'}
                  </span>
                </div>
              </div>
            )}

            {/* Message Body */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-white/60 mb-2 font-bold">
                Message Content
              </label>
              <div className="p-4 bg-black/40 border border-white/10 text-white/90 text-sm whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                {selectedMessage.message}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-white/50">Status:</span>
                <select
                  aria-label="Update status in detail modal"
                  value={selectedMessage.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selectedMessage.id,
                      e.target.value as 'new' | 'read' | 'replied' | 'spam'
                    )
                  }
                  className="bg-black border border-white/20 text-white text-xs px-2 py-1 outline-none"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="spam">Spam</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="px-3 py-1.5 bg-red-900/40 border border-red-500/40 text-red-300 hover:bg-red-800/60 uppercase tracking-wider font-bold transition-colors"
                >
                  Delete Message
                </button>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-1.5 bg-white/10 text-white hover:bg-white/20 uppercase tracking-wider font-bold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
