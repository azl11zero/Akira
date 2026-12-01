'use client';

import React, { useState } from 'react';
import { submitContactMessageAction } from '@/app/actions/contact';

export default function ContactForm({
  commissionsEnabled,
}: {
  commissionsEnabled: boolean;
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    project: '',
    deadline: '',
    budget: '',
    hp_field: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await submitContactMessageAction({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        project: commissionsEnabled ? formData.project : undefined,
        deadline: commissionsEnabled ? formData.deadline : undefined,
        budget: commissionsEnabled ? formData.budget : undefined,
        hp_field: formData.hp_field,
      });

      if (!res.success) {
        setError(res.error || 'Failed to submit message.');
      } else {
        setSubmitted(true);
      }
    } catch (err: any) {
      setError(err?.message || 'A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="py-8 space-y-4 text-left">
        <h2
          className="text-2xl text-[#8f0a0a]"
          style={{
            fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
            fontWeight: 400,
          }}
        >
          Message Received
        </h2>
        <p className="text-[#5b5b5b] text-[15px] leading-relaxed">
          Thank you! Your message has been received. We review all correspondence and respond promptly.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFormData({
                name: '',
                email: '',
                subject: '',
                message: '',
                project: '',
                deadline: '',
                budget: '',
                hp_field: '',
              });
            }}
            className="h-12 px-6 bg-[#8f0a0a] text-white text-xs uppercase tracking-wider font-bold hover:opacity-90 transition-opacity"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 border border-[#8f0a0a] text-[#8f0a0a] text-sm" role="alert">
          {error}
        </div>
      )}

      {/* Honeypot field hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="hp_field">Do not fill this field</label>
        <input
          id="hp_field"
          type="text"
          name="hp_field"
          value={formData.hp_field}
          onChange={(e) => setFormData({ ...formData, hp_field: e.target.value })}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Full Name */}
      <div>
        <label htmlFor="contact-name" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
          Full Name <span className="text-[#8f0a0a]">*</span>
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
          placeholder="Your full name"
        />
      </div>

      {/* Email Address */}
      <div>
        <label htmlFor="contact-email" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
          Email Address <span className="text-[#8f0a0a]">*</span>
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
          placeholder="name@domain.com"
        />
      </div>

      {/* Subject */}
      <div>
        <label htmlFor="contact-subject" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
          Subject <span className="text-[#8f0a0a]">*</span>
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
          placeholder="Inquiry regarding pattern licensing or atelier crafts"
        />
      </div>

      {/* Commission Optional Fields (Toggled via Admin Settings) */}
      {commissionsEnabled && (
        <div className="pt-2 border-t border-[#e4dedc] space-y-4">
          <div className="text-xs uppercase tracking-wider text-[#5b5b5b] font-medium">
            Commission Parameters (Optional)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="contact-project" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
                Project Scope
              </label>
              <input
                id="contact-project"
                type="text"
                value={formData.project}
                onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
                placeholder="e.g. Articulated Helmet"
              />
            </div>

            <div>
              <label htmlFor="contact-deadline" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
                Target Deadline
              </label>
              <input
                id="contact-deadline"
                type="text"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
                placeholder="e.g. October 2026"
              />
            </div>

            <div>
              <label htmlFor="contact-budget" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
                Target Budget
              </label>
              <input
                id="contact-budget"
                type="text"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
                placeholder="e.g. $1,200 - $1,800"
              />
            </div>
          </div>
        </div>
      )}

      {/* Message Content */}
      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
          Message <span className="text-[#8f0a0a]">*</span>
        </label>
        <textarea
          id="contact-message"
          required
          rows={6}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full p-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all resize-y"
          placeholder="Describe your inquiry, technical questions, or commission vision..."
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto h-12 px-8 bg-[#8f0a0a] text-white text-xs uppercase tracking-wider font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          {loading ? 'Transmitting...' : 'Send Message'}
        </button>
      </div>
    </form>
  );
}
